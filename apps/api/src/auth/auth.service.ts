import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'crypto';
import { UserRole } from '@surakshasetu/shared';
import { DemoStoreService, DemoUserRecord } from '../database/demo-store.service';
import { DbService } from '../database/db.service';

interface OtpEntry {
  otpHash: string;
  expiresAt: number;
  attempts: number;
}

@Injectable()
export class AuthService {
  private readonly otpStore = new Map<string, OtpEntry>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly demoStore: DemoStoreService,
    private readonly db: DbService,
  ) {}

  private hashOtp(otp: string): string {
    return createHash('sha256').update(otp).digest('hex');
  }

  private normalizePhone(phone: string): string {
    const cleaned = phone.replace(/[\s-]/g, '').trim();
    return /^\d{10}$/.test(cleaned) ? `+91${cleaned}` : cleaned;
  }

  async requestOtp(phone: string) {
    const normalized = this.normalizePhone(phone);
    if (!/^\+?\d{10,15}$/.test(normalized)) {
      throw new BadRequestException('Invalid phone number format');
    }

    const demoMode = process.env.DEMO_MODE !== 'false';
    const otp = demoMode
      ? '123456'
      : String(Math.floor(100000 + Math.random() * 900000));
    const otpHash = this.hashOtp(otp);
    const expirySec = Number(process.env.OTP_EXPIRY_SECONDS || 300);

    this.otpStore.set(normalized, {
      otpHash,
      expiresAt: Date.now() + expirySec * 1000,
      attempts: 0,
    });

    await this.db.query(
      `INSERT INTO otp_verifications (phone, otp_hash, purpose, expires_at) VALUES ($1, $2, 'login', NOW() + ($3 || ' seconds')::interval)`,
      [normalized, otpHash, String(expirySec)],
    );

    return {
      sent: true,
      phone: normalized,
      expiresInSeconds: expirySec,
      demoHint: demoMode ? 'Demo OTP is 123456' : undefined,
    };
  }

  async verifyOtp(phone: string, otp: string) {
    const normalized = this.normalizePhone(phone);
    const demoMode = process.env.DEMO_MODE !== 'false';
    const entry = this.otpStore.get(normalized);

    const validDemoOtp = demoMode && otp === '123456';
    const validStoredOtp =
      entry &&
      entry.attempts < 5 &&
      entry.expiresAt > Date.now() &&
      entry.otpHash === this.hashOtp(otp);

    if (!validDemoOtp && !validStoredOtp) {
      if (entry) {
        entry.attempts += 1;
        if (entry.attempts >= 5) this.otpStore.delete(normalized);
      }
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    this.otpStore.delete(normalized);

    let user = this.demoStore.users.find((u) => u.phone === normalized);
    if (!user) {
      // Auto-register new customer in demo store
      user = {
        id: `usr-${Date.now()}`,
        phone: normalized,
        email: `${normalized.replace('+', '')}@demo.surakshasetu.in`,
        role: UserRole.CUSTOMER,
        fullName: 'New Family Member',
        preferredLanguage: 'hi' as DemoUserRecord['preferredLanguage'],
      };
      this.demoStore.users.push(user);
    }

    return this.issueToken(user);
  }

  async demoLogin(role: UserRole) {
    if (process.env.DEMO_MODE === 'false') {
      throw new UnauthorizedException('Demo login is disabled in production');
    }
    const user = this.demoStore.users.find((u) => u.role === role);
    if (!user) {
      throw new UnauthorizedException(`No demo account found for role ${role}`);
    }
    return this.issueToken(user);
  }

  private async issueToken(user: DemoUserRecord) {
    const payload = {
      sub: user.id,
      phone: user.phone,
      role: user.role,
      fullName: user.fullName,
      preferredLanguage: user.preferredLanguage,
      agentId: user.agentId,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_SECRET || 'surakshasetu-dev-secret-change-in-prod',
      expiresIn: '12h',
    });

    this.demoStore.logAudit({
      actorUserId: user.id,
      actorRole: user.role,
      action: 'AUTH_LOGIN',
      entityType: 'user',
      entityId: user.id,
      details: { phone: user.phone },
    });

    return {
      accessToken,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        preferredLanguage: user.preferredLanguage,
        agentId: user.agentId,
      },
    };
  }
}

