import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { createHmac } from 'crypto';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { AgentStatus, UserRole } from '@surakshasetu/shared';
import { DemoStoreService } from '../database/demo-store.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

class UpdateAgentStatusDto {
  @IsEnum(AgentStatus)
  status!: AgentStatus;

  @IsOptional()
  @IsString()
  remarks?: string;
}

class FraudReportDto {
  @IsOptional()
  @IsString()
  agentCode?: string;

  @IsOptional()
  @IsString()
  reporterPhone?: string;

  @IsString()
  reason!: string;
}

@Controller('agents')
export class AgentsController {
  constructor(private readonly demoStore: DemoStoreService) {}

  private signQrToken(token: string): string {
    const secret = process.env.QR_SIGNING_SECRET || 'surakshasetu-qr-dev-secret';
    return createHmac('sha256', secret).update(token).digest('hex').slice(0, 16);
  }

  @Get('verify/:tokenOrCode')
  verifyAgent(@Param('tokenOrCode') tokenOrCode: string) {
    const normalized = tokenOrCode.trim().toUpperCase();
    const agent = this.demoStore.agents.find(
      (a) =>
        a.qrToken.toUpperCase() === normalized ||
        a.agentCode.toUpperCase() === normalized,
    );

    if (!agent) {
      this.demoStore.logAudit({
        action: 'AGENT_VERIFY_NOT_FOUND',
        entityType: 'agent',
        entityId: normalized,
        details: { query: normalized },
      });
      throw new NotFoundException(
        'Agent record not found. Do not trust screenshots or unverified QR codes.',
      );
    }

    const serverSignature = this.signQrToken(agent.qrToken);
    this.demoStore.logAudit({
      action: 'AGENT_VERIFIED_PUBLIC',
      entityType: 'agent',
      entityId: agent.id,
      details: { agentCode: agent.agentCode, status: agent.status },
    });

    return {
      verified: agent.status === AgentStatus.VERIFIED,
      agentCode: agent.agentCode,
      fullName: agent.fullName,
      status: agent.status,
      authorizedRegion: agent.authorizedRegion,
      registeredPhone: agent.registeredPhone,
      licenseNumber: agent.licenseNumber,
      qrToken: agent.qrToken,
      serverSignature,
      lastVerifiedAt: agent.lastVerifiedAt,
      warning:
        agent.status !== AgentStatus.VERIFIED
          ? `Caution: This agent is currently ${agent.status.toUpperCase()}. Do not share money or OTP.`
          : undefined,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OPS, UserRole.ADMIN)
  listAllAgents() {
    return this.demoStore.agents;
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OPS, UserRole.ADMIN)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateAgentStatusDto,
    @Req() req: { user: { sub: string; role: string } },
  ) {
    const agent = this.demoStore.agents.find((a) => a.id === id);
    if (!agent) throw new NotFoundException('Agent not found');
    agent.status = dto.status;
    agent.lastVerifiedAt = new Date().toISOString();

    this.demoStore.logAudit({
      actorUserId: req.user.sub,
      actorRole: req.user.role,
      action: 'AGENT_STATUS_UPDATED',
      entityType: 'agent',
      entityId: agent.id,
      details: { newStatus: dto.status, remarks: dto.remarks },
    });
    return agent;
  }

  @Post('fraud-report')
  reportFraud(@Body() dto: FraudReportDto) {
    const report = {
      id: `frd-${Date.now()}`,
      agentCode: dto.agentCode,
      reporterPhone: dto.reporterPhone,
      reason: dto.reason,
      status: 'open' as const,
      createdAt: new Date().toISOString(),
    };
    this.demoStore.fraudReports.unshift(report);
    this.demoStore.logAudit({
      action: 'FRAUD_REPORT_SUBMITTED',
      entityType: 'fraud_report',
      entityId: report.id,
      details: { agentCode: dto.agentCode },
    });
    return report;
  }
}

