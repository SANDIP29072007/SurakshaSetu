import { Injectable } from '@nestjs/common';

@Injectable()
export class InsuranceProviderAdapter {
  getMode(): 'sandbox' | 'live' {
    return process.env.INSURANCE_PROVIDER === 'live' &&
      process.env.INSURANCE_API_KEY
      ? 'live'
      : 'sandbox';
  }

  async submitApplication(applicationRef: string) {
    return {
      accepted: true,
      insurerRef: `INS-DEMO-${applicationRef}`,
      mode: this.getMode(),
      note: 'Demo submission recorded in sandbox. No actual insurer policy issued.',
    };
  }

  async submitClaim(claimRef: string) {
    return {
      accepted: true,
      insurerClaimRef: `INS-CLM-${claimRef}`,
      mode: this.getMode(),
      note: 'Demo claim submitted for authorized human review.',
    };
  }
}

@Injectable()
export class PaymentProviderAdapter {
  getMode(): 'sandbox' | 'live' {
    return process.env.PAYMENT_PROVIDER === 'razorpay' &&
      process.env.PAYMENT_KEY_SECRET
      ? 'live'
      : 'sandbox';
  }

  async createSandboxPayment(policyNumber: string, amountInr: number) {
    return {
      gatewayRef: `PAY-DEMO-${Date.now()}`,
      policyNumber,
      amountInr,
      status: 'completed',
      mode: this.getMode(),
      note: 'Simulated payment transaction in sandbox mode.',
    };
  }
}

