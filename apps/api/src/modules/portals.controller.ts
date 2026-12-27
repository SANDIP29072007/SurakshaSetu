import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AgentStatus, ClaimStatus, PolicyStatus, UserRole } from '@surakshasetu/shared';
import { DemoStoreService } from '../database/demo-store.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('portals')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PortalsController {
  constructor(private readonly demoStore: DemoStoreService) {}

  @Get('agent/customers')
  @Roles(UserRole.AGENT)
  getAgentCustomers(@Req() req: { user: { sub: string; agentId?: string } }) {
    const authorizedPolicies = this.demoStore.policies.filter(
      (p) => p.agentId === req.user.agentId,
    );
    const customerIds = new Set(authorizedPolicies.map((p) => p.customerId));

    this.demoStore.logAudit({
      actorUserId: req.user.sub,
      actorRole: UserRole.AGENT,
      action: 'AGENT_VIEWED_AUTHORIZED_CUSTOMERS',
      entityType: 'agent',
      entityId: req.user.agentId,
      details: { count: customerIds.size },
    });

    // Never expose personal customer documents to agents
    return this.demoStore.users
      .filter((u) => customerIds.has(u.id))
      .map((u) => ({
        id: u.id,
        fullName: u.fullName,
        phone: u.phone,
        preferredLanguage: u.preferredLanguage,
        district: u.district,
        state: u.state,
        policiesCount: authorizedPolicies.filter((p) => p.customerId === u.id).length,
      }));
  }

  @Get('ops/overview')
  @Roles(UserRole.OPS, UserRole.ADMIN)
  getOpsOverview() {
    return {
      applications: this.demoStore.applications,
      claims: this.demoStore.claims,
      agents: this.demoStore.agents,
      fraudReports: this.demoStore.fraudReports,
      atRiskPolicies: this.demoStore.policies.filter(
        (p) => p.status !== PolicyStatus.ACTIVE,
      ),
    };
  }

  @Get('admin/overview')
  @Roles(UserRole.ADMIN)
  getAdminOverview() {
    const kpis = {
      registeredCustomers: this.demoStore.users.filter(
        (u) => u.role === UserRole.CUSTOMER,
      ).length,
      verifiedAgents: this.demoStore.agents.filter(
        (a) => a.status === AgentStatus.VERIFIED,
      ).length,
      applicationsCount: this.demoStore.applications.length,
      policiesMonitored: this.demoStore.policies.length,
      atRiskPolicies: this.demoStore.policies.filter(
        (p) => p.status !== PolicyStatus.ACTIVE,
      ).length,
      claimsInitiated: this.demoStore.claims.length,
      claimsAwaitingReview: this.demoStore.claims.filter(
        (c) =>
          c.status === ClaimStatus.SUBMITTED ||
          c.status === ClaimStatus.UNDER_REVIEW,
      ).length,
    };

    return {
      isSimulatedAnalytics: true,
      kpis,
      charts: {
        languageUsage: [
          { language: 'Hindi', users: 1420 },
          { language: 'Gujarati', users: 640 },
          { language: 'Bhojpuri', users: 410 },
          { language: 'English', users: 330 },
        ],
        policyHealthDistribution: [
          { status: 'Healthy', count: 1680 },
          { status: 'Attention required', count: 420 },
          { status: 'At risk', count: 190 },
        ],
        monthlyGrowth: [
          { month: 'Jul', customers: 420, claims: 12 },
          { month: 'Aug', customers: 680, claims: 18 },
          { month: 'Sep', customers: 1050, claims: 24 },
          { month: 'Oct', customers: 1580, claims: 31 },
          { month: 'Nov', customers: 2140, claims: 37 },
          { month: 'Dec', customers: 2800, claims: 42 },
        ],
      },
      auditLogs: this.demoStore.auditLogs.slice(0, 50),
      products: this.demoStore.products,
      knowledgeBase: this.demoStore.knowledgeBase,
    };
  }
}

