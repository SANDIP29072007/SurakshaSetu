import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApplicationStatus, UserRole } from '@surakshasetu/shared';
import { DemoStoreService } from '../database/demo-store.service';
import { InsuranceProviderAdapter } from '../adapters/insurance.adapter';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

class CreateApplicationDto {
  @IsString()
  productId!: string;

  @IsNumber()
  @Min(100000)
  sumAssuredInr!: number;

  @IsNumber()
  @Min(50)
  premiumInr!: number;

  @IsString()
  paymentFrequency!: string;

  @IsString()
  nomineeName!: string;

  @IsString()
  nomineeRelationship!: string;

  @IsOptional()
  @IsString()
  customerId?: string;
}

@Controller('products')
export class ProductsController {
  constructor(
    private readonly demoStore: DemoStoreService,
    private readonly insuranceAdapter: InsuranceProviderAdapter,
  ) {}

  @Get()
  listProducts(
    @Query('maxMonthlyBudget') maxMonthlyBudget?: string,
    @Query('monthlyIncome') monthlyIncome?: string,
  ) {
    const budget = maxMonthlyBudget ? Number(maxMonthlyBudget) : Infinity;
    const income = monthlyIncome ? Number(monthlyIncome) : 0;

    return this.demoStore.products.map((p) => ({
      ...p,
      eligibleForBudget: p.minMonthlyPremiumInr <= budget,
      indicativeRecommendedCoverInr:
        income > 0 ? Math.min(p.maxSumAssuredInr, income * 12 * 10) : p.minSumAssuredInr,
      disclaimer:
        'Educational illustration only — not a confirmed insurer quote.',
    }));
  }

  @Get('applications')
  @UseGuards(JwtAuthGuard)
  listApplications(@Req() req: { user: { sub: string; role: string; agentId?: string } }) {
    if (req.user.role === UserRole.OPS || req.user.role === UserRole.ADMIN) {
      return this.demoStore.applications;
    }
    if (req.user.role === UserRole.AGENT) {
      return this.demoStore.applications.filter(
        (a) => a.agentId === req.user.agentId,
      );
    }
    return this.demoStore.applications.filter(
      (a) => a.customerId === req.user.sub,
    );
  }

  @Post('applications')
  @UseGuards(JwtAuthGuard)
  async createApplication(
    @Body() dto: CreateApplicationDto,
    @Req() req: { user: { sub: string; role: string; agentId?: string } },
  ) {
    const product = this.demoStore.products.find((p) => p.id === dto.productId);
    if (!product) throw new NotFoundException('Product not found');

    if (
      dto.sumAssuredInr < product.minSumAssuredInr ||
      dto.sumAssuredInr > product.maxSumAssuredInr ||
      dto.premiumInr < product.minMonthlyPremiumInr
    ) {
      throw new BadRequestException('Coverage or premium outside product limits');
    }

    if (req.user.role === UserRole.AGENT && dto.customerId) {
      const authorized = this.demoStore.policies.some(
        (p) => p.customerId === dto.customerId && p.agentId === req.user.agentId,
      );
      if (!authorized) {
        throw new ForbiddenException('Agent not authorized for this customer');
      }
    }

    const applicationRef = `APP-DEMO-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const insurerRes = await this.insuranceAdapter.submitApplication(applicationRef);

    const record = {
      id: `app-${Date.now()}`,
      applicationRef,
      customerId:
        req.user.role === UserRole.AGENT && dto.customerId
          ? dto.customerId
          : req.user.sub,
      agentId: req.user.agentId,
      productId: product.id,
      productName: product.name,
      sumAssuredInr: dto.sumAssuredInr,
      premiumInr: dto.premiumInr,
      paymentFrequency: dto.paymentFrequency,
      nomineeName: dto.nomineeName,
      nomineeRelationship: dto.nomineeRelationship,
      status: ApplicationStatus.SUBMITTED,
      createdAt: new Date().toISOString(),
    };

    this.demoStore.applications.unshift(record);
    this.demoStore.logAudit({
      actorUserId: req.user.sub,
      actorRole: req.user.role,
      action: 'APPLICATION_SUBMITTED',
      entityType: 'insurance_application',
      entityId: record.id,
      details: { applicationRef, mode: insurerRes.mode },
    });

    return {
      application: record,
      insurerSubmission: insurerRes,
    };
  }
}

