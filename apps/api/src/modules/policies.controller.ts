import {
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
import {
  calculatePolicyHealthScore,
  PolicyStatus,
  UserRole,
} from '@surakshasetu/shared';
import { DemoStoreService } from '../database/demo-store.service';
import { PaymentProviderAdapter } from '../adapters/insurance.adapter';
import { EventsGateway } from '../events/events.gateway';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('policies')
@UseGuards(JwtAuthGuard)
export class PoliciesController {
  constructor(
    private readonly demoStore: DemoStoreService,
    private readonly paymentAdapter: PaymentProviderAdapter,
    private readonly events: EventsGateway,
  ) {}

  private enrichPolicy(p: (typeof this.demoStore.policies)[number]) {
    const daysToNextDue = Math.ceil(
      (new Date(p.nextDueDate).getTime() - Date.now()) / 86400000,
    );
    const health = calculatePolicyHealthScore({
      paymentConsistencyPct: p.paymentConsistencyPct,
      daysToNextDue,
      policyStatus: p.status,
      documentCompletenessPct: p.documentCompletenessPct,
      nomineeComplete: Boolean(p.nominee && p.nominee.allocationPct === 100),
    });

    return {
      ...p,
      daysToNextDue,
      health,
    };
  }

  @Get()
  listPolicies(@Req() req: { user: { sub: string; role: string; agentId?: string } }) {
    let list = this.demoStore.policies;
    if (req.user.role === UserRole.CUSTOMER) {
      list = list.filter((p) => p.customerId === req.user.sub);
    } else if (req.user.role === UserRole.AGENT) {
      list = list.filter((p) => p.agentId === req.user.agentId);
    }
    return list.map((p) => this.enrichPolicy(p));
  }

  @Post(':id/pay-sandbox')
  async paySandbox(
    @Param('id') id: string,
    @Req() req: { user: { sub: string; role: string; agentId?: string } },
  ) {
    const policy = this.demoStore.policies.find((p) => p.id === id);
    if (!policy) throw new NotFoundException('Policy not found');

    if (
      (req.user.role === UserRole.CUSTOMER && policy.customerId !== req.user.sub) ||
      (req.user.role === UserRole.AGENT && policy.agentId !== req.user.agentId)
    ) {
      throw new ForbiddenException('Not authorized to access this policy');
    }

    const receipt = await this.paymentAdapter.createSandboxPayment(
      policy.policyNumber,
      policy.premiumAmountInr,
    );

    policy.status = PolicyStatus.ACTIVE;
    policy.paymentConsistencyPct = Math.min(100, policy.paymentConsistencyPct + 5);
    policy.nextDueDate = new Date(Date.now() + 30 * 86400000)
      .toISOString()
      .slice(0, 10);

    const notif = {
      id: `notif-${Date.now()}`,
      userId: policy.customerId,
      channel: 'in_app',
      category: 'payment_receipt',
      title: `Sandbox payment recorded for ${policy.policyNumber}`,
      body: `Simulated ₹${policy.premiumAmountInr} payment (${receipt.gatewayRef}).`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.demoStore.notifications.unshift(notif);
    this.events.emitNotification(policy.customerId, notif);

    this.demoStore.logAudit({
      actorUserId: req.user.sub,
      actorRole: req.user.role,
      action: 'SANDBOX_PREMIUM_PAID',
      entityType: 'policy',
      entityId: policy.id,
      details: receipt,
    });

    return {
      receipt,
      policy: this.enrichPolicy(policy),
    };
  }

  @Get('notifications')
  listNotifications(@Req() req: { user: { sub: string } }) {
    return this.demoStore.notifications.filter(
      (n) => n.userId === req.user.sub,
    );
  }

  @Patch('notifications/:id/read')
  markNotificationRead(
    @Param('id') id: string,
    @Req() req: { user: { sub: string } },
  ) {
    const notif = this.demoStore.notifications.find(
      (n) => n.id === id && n.userId === req.user.sub,
    );
    if (!notif) throw new NotFoundException('Notification not found');
    notif.read = true;
    return notif;
  }

  @Post('notifications/read-all')
  markAllNotificationsRead(@Req() req: { user: { sub: string } }) {
    let updated = 0;
    for (const n of this.demoStore.notifications) {
      if (n.userId === req.user.sub && !n.read) {
        n.read = true;
        updated += 1;
      }
    }
    return { updated };
  }
}

