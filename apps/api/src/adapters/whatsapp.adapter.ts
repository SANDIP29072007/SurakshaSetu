import { Injectable } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { SupportedLanguage } from '@surakshasetu/shared';
import { DemoStoreService } from '../database/demo-store.service';
import { AIProviderAdapter } from './ai.adapter';

@Injectable()
export class WhatsAppProviderAdapter {
  constructor(
    private readonly demoStore: DemoStoreService,
    private readonly ai: AIProviderAdapter,
  ) {}

  verifyWebhookSignature(rawBody: string, signatureHeader?: string): boolean {
    const secret = process.env.WHATSAPP_APP_SECRET;
    if (!secret) return process.env.DEMO_MODE !== 'false';
    if (!signatureHeader) return false;
    const expected =
      'sha256=' + createHmac('sha256', secret).update(rawBody).digest('hex');
    const a = Buffer.from(expected);
    const b = Buffer.from(signatureHeader);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  getMenuText(lang: SupportedLanguage): string {
    if (lang === SupportedLanguage.GU) {
      return [
        'Namaste! Hu SurakshaSetu chhu. Tame Gujarati, Hindi ke Bhojpuri ma mahiti melvi shako chho.',
        '1. Insurance samjho',
        '2. Insurance options juo',
        '3. Agent verify karo',
        '4. Policy status juo',
        '5. Premium reminder',
        '6. Claim sharu karo',
        '7. Human support',
      ].join('\n');
    }
    if (lang === SupportedLanguage.EN) {
      return [
        'Namaste! I am SurakshaSetu. Choose an option:',
        '1. Understand insurance',
        '2. Explore micro-insurance options',
        '3. Verify an agent (QR / Code)',
        '4. Check policy status & health',
        '5. Premium reminder',
        '6. Start a claim',
        '7. Human support',
      ].join('\n');
    }
    if (lang === SupportedLanguage.BHO) {
      return [
        'Namaste! Hum SurakshaSetu baani. Raura apan policy ke jaankari Bhojpuri, Hindi ya Gujarati me le sakila.',
        '1. Insurance samjhi',
        '2. Insurance options dekhi',
        '3. Agent verify kari',
        '4. Policy status dekhi',
        '5. Premium reminder',
        '6. Claim shuru kari',
        '7. Human support',
      ].join('\n');
    }
    return [
      'Namaste! Main SurakshaSetu hoon. Aap apni policy ki jaankari Hindi, Gujarati ya Bhojpuri mein le sakte hain.',
      '1. Insurance samjhein',
      '2. Insurance options dekhein',
      '3. Agent verify karein',
      '4. Policy status dekhein',
      '5. Premium reminder',
      '6. Claim shuru karein',
      '7. Human support',
    ].join('\n');
  }

  async handleIncomingMessage(params: {
    phone: string;
    text: string;
    language?: SupportedLanguage;
  }) {
    const trimmed = params.text.trim();
    const lang = params.language
      ? /[\u0A80-\u0AFF]/.test(trimmed)
        ? SupportedLanguage.GU
        : /[\u0900-\u097F]/.test(trimmed)
          ? params.language === SupportedLanguage.BHO
            ? SupportedLanguage.BHO
            : SupportedLanguage.HI
          : params.language
      : this.ai.detectLanguage(trimmed, SupportedLanguage.HI);

    let reply = '';
    if (/^(hi|hello|namaste|menu|start|0)$/i.test(trimmed)) {
      reply = this.getMenuText(lang);
    } else if (trimmed === '1') {
      const res = await this.ai.chat({
        message: 'Mujhe life insurance samajhna hai',
        language: lang,
      });
      reply = res.reply;
    } else if (trimmed === '2') {
      reply =
        'Micro-insurance educational illustrations start around ₹3/day (₹90/month) for ₹2L–₹5L cover. Visit Explore Insurance in the portal to compare.';
    } else if (trimmed === '3' || trimmed.toUpperCase().startsWith('AGT-')) {
      const code = trimmed === '3' ? 'AGT-UP-1042' : trimmed.toUpperCase();
      const agent = this.demoStore.agents.find((a) => a.agentCode === code);
      reply = agent
        ? `Agent ${agent.fullName} (${agent.agentCode}) status: ${agent.status.toUpperCase()} — Region: ${agent.authorizedRegion}.`
        : 'Agent code not found. Never share OTP or cash without verifying the agent QR.';
    } else if (trimmed === '4') {
      const user = this.demoStore.users.find((u) => u.phone === params.phone);
      const policy = user
        ? this.demoStore.policies.find((p) => p.customerId === user.id)
        : undefined;
      reply = policy
        ? `Policy ${policy.policyNumber}: ${policy.status.toUpperCase()}, Next due: ${policy.nextDueDate}, Amount: ₹${policy.premiumAmountInr}. (Demo data)`
        : 'No policy linked to this phone number in demo records.';
    } else if (trimmed === '5') {
      reply =
        'Premium reminders are active on WhatsApp and SMS. Policy SS-DEMO-2024-3109 is currently in its 30-day grace period.';
    } else if (trimmed === '6') {
      reply =
        'To start a claim in one photo, upload the death certificate in the SurakshaSetu Customer Portal -> Start a Claim, or send the photo here for guided extraction.';
    } else if (trimmed === '7') {
      reply =
        'Human support request logged. A trained SurakshaSetu advisor will call you back shortly.';
    } else {
      const res = await this.ai.chat({ message: trimmed, language: lang });
      reply = res.reply;
    }

    return {
      to: params.phone,
      language: lang,
      reply,
      deliveryStatus: 'delivered',
      mode:
        process.env.WHATSAPP_PROVIDER === 'meta' &&
        process.env.WHATSAPP_ACCESS_TOKEN
          ? 'live'
          : 'sandbox',
    };
  }
}

