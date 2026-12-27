import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { ClaimStatus, UserRole } from '@surakshasetu/shared';
import { DemoStoreService } from '../database/demo-store.service';
import { OCRProviderAdapter } from '../adapters/ocr.adapter';
import { InsuranceProviderAdapter } from '../adapters/insurance.adapter';
import { EventsGateway } from '../events/events.gateway';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

class OcrExtractDto {
  @IsString()
  fileName!: string;
}

class CreateClaimDto {
  @IsString()
  policyId!: string;

  @IsString()
  deceasedName!: string;

  @IsString()
  dateOfDeath!: string;

  @IsString()
  deathCertRegNo!: string;

  @IsString()
  issuingAuthority!: string;

  @IsBoolean()
  claimantVerifiedData!: boolean;

  @IsString()
  fileName!: string;
}

class ReviewClaimDto {
  @IsEnum(ClaimStatus)
  status!: ClaimStatus;

  @IsOptional()
  @IsString()
  note?: string;
}

@Controller('claims')
@UseGuards(JwtAuthGuard)
export class ClaimsController {
  constructor(
    private readonly demoStore: DemoStoreService,
    private readonly ocr: OCRProviderAdapter,
    private readonly insuranceAdapter: InsuranceProviderAdapter,
    private readonly events: EventsGateway,
  ) {}

  @Post('ocr-extract')
  extractOcr(@Body() dto: OcrExtractDto) {
    return this.ocr.extractDeathCertificate(dto.fileName);
  }

  @Get()
  listClaims(@Req() req: { user: { sub: string; role: string } }) {
    if (req.user.role === UserRole.OPS || req.user.role === UserRole.ADMIN) {
      return this.demoStore.claims;
    }
    return this.demoStore.claims.filter(
      (c) => c.claimantUserId === req.user.sub,
    );
  }

  @Post()
  async createClaim(
    @Body() dto: CreateClaimDto,
    @Req() req: { user: { sub: string; role: string } },
  ) {
    const policy = this.demoStore.policies.find((p) => p.id === dto.policyId);
    if (!policy) throw new NotFoundException('Policy not found');

    if (
      req.user.role !== UserRole.OPS &&
      req.user.role !== UserRole.ADMIN &&
      policy.customerId !== req.user.sub
    ) {
      throw new ForbiddenException('Not authorized to file a claim on this policy');
    }
    if (!dto.claimantVerifiedData) {
      throw new BadRequestException('Claimant must verify extracted details before submission');
    }

    const claimRef = `CLM-DEMO-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const insurerRes = await this.insuranceAdapter.submitClaim(claimRef);
    const now = new Date().toISOString();

    const record = {
      id: `clm-${Date.now()}`,
      claimRef,
      policyId: policy.id,
      policyNumber: policy.policyNumber,
      claimantUserId: req.user.sub,
      deceasedName: dto.deceasedName,
      dateOfDeath: dto.dateOfDeath,
      deathCertRegNo: dto.deathCertRegNo,
      issuingAuthority: dto.issuingAuthority,
      claimantVerifiedData: dto.claimantVerifiedData,
      status: ClaimStatus.SUBMITTED,
      fraudFlags: [
        {
          code: 'HUMAN_REVIEW_REQUIRED',
          label: 'Standard human officer verification required before any decision',
        },
      ],
      documents: [
        {
          id: `doc-${Date.now()}`,
          docType: 'death_certificate',
          fileName: dto.fileName,
          verifiedByOps: false,
          uploadedAt: now,
        },
      ],
      history: [
        {
          status: ClaimStatus.DRAFT,
          note: 'OCR extracted death certificate details',
          timestamp: now,
        },
        {
          status: ClaimStatus.SUBMITTED,
          note: `Submitted (${insurerRes.mode} mode) — awaiting human ops review`,
          timestamp: now,
        },
      ],
      insurerMode: insurerRes.mode,
      submittedAt: now,
      createdAt: now,
    };

    this.demoStore.claims.unshift(record);
    this.demoStore.logAudit({
      actorUserId: req.user.sub,
      actorRole: req.user.role,
      action: 'CLAIM_SUBMITTED',
      entityType: 'claim',
      entityId: record.id,
      details: { claimRef, mode: insurerRes.mode },
    });

    return {
      claim: record,
      insurerSubmission: insurerRes,
    };
  }

  @Patch(':id/review')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OPS, UserRole.ADMIN)
  reviewClaim(
    @Param('id') id: string,
    @Body() dto: ReviewClaimDto,
    @Req() req: { user: { sub: string; role: string } },
  ) {
    const claim = this.demoStore.claims.find((c) => c.id === id);
    if (!claim) throw new NotFoundException('Claim not found');

    claim.status = dto.status;
    claim.history.push({
      status: dto.status,
      note: dto.note || `Updated to ${dto.status} by human officer`,
      timestamp: new Date().toISOString(),
    });

    this.events.emitClaimUpdate(claim.claimRef, {
      claimRef: claim.claimRef,
      status: claim.status,
    });

    this.demoStore.logAudit({
      actorUserId: req.user.sub,
      actorRole: req.user.role,
      action: 'CLAIM_REVIEWED',
      entityType: 'claim',
      entityId: claim.id,
      details: { status: dto.status, note: dto.note },
    });

    return claim;
  }
}

