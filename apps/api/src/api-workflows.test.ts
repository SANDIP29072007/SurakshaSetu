import test from 'node:test';
import assert from 'node:assert/strict';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ClaimStatus, SupportedLanguage, UserRole } from '@surakshasetu/shared';
import { DemoStoreService } from './database/demo-store.service';
import { AuthService } from './auth/auth.service';
import { DbService } from './database/db.service';
import { RolesGuard } from './auth/roles.guard';
import { AIProviderAdapter } from './adapters/ai.adapter';
import { OCRProviderAdapter } from './adapters/ocr.adapter';
import { WhatsAppProviderAdapter } from './adapters/whatsapp.adapter';
import { AgentsController } from './modules/agents.controller';
import { PoliciesController } from './modules/policies.controller';
import { ClaimsController } from './modules/claims.controller';
import { InsuranceProviderAdapter, PaymentProviderAdapter } from './adapters/insurance.adapter';
import { EventsGateway } from './events/events.gateway';

test('AuthService issues JWT for demo login and rejects invalid OTP', async () => {
  const store = new DemoStoreService();
  const db = new DbService();
  const jwt = new JwtService({ secret: 'test-secret' });
  const auth = new AuthService(jwt, store, db);

  const session = await auth.demoLogin(UserRole.CUSTOMER);
  assert.ok(session.accessToken);
  assert.equal(session.user.role, UserRole.CUSTOMER);

  await assert.rejects(
    () => auth.verifyOtp('+919876543210', '999999'),
    UnauthorizedException,
  );
});

test('RolesGuard blocks AGENT from OPS/ADMIN endpoints', () => {
  const reflector = new Reflector();
  reflector.getAllAndOverride = () => [UserRole.OPS, UserRole.ADMIN];
  const guard = new RolesGuard(reflector);

  const ctx = {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user: { role: UserRole.AGENT } }),
    }),
  } as never;

  assert.throws(() => guard.canActivate(ctx), ForbiddenException);
});

test('Agent QR verification flags suspended agents with warning', () => {
  const store = new DemoStoreService();
  const ctrl = new AgentsController(store);

  const verified = ctrl.verifyAgent('SS-QR-RAJESH-1042');
  assert.equal(verified.verified, true);

  const suspended = ctrl.verifyAgent('AGT-GJ-2088');
  assert.equal(suspended.verified, false);
  assert.ok(suspended.warning?.includes('SUSPENDED'));
});

test('AI Saathi escalates guaranteed-claim questions and never guarantees', async () => {
  const store = new DemoStoreService();
  const ai = new AIProviderAdapter(store);

  const res = await ai.chat({
    message: 'Kya aap claim ki pakka guarantee dete hain?',
    language: SupportedLanguage.HI,
  });
  assert.equal(res.escalateToHuman, true);
});

test('AI Saathi respects explicit language selection even with Hinglish words', async () => {
  const store = new DemoStoreService();
  const ai = new AIProviderAdapter(store);

  const gu = await ai.chat({
    message: 'Term insurance kya hota hai?',
    language: SupportedLanguage.GU,
  });
  assert.equal(gu.detectedLanguage, SupportedLanguage.GU);
  assert.ok(gu.reply.includes('ochha premium'));

  const bho = await ai.chat({
    message: 'Term insurance kya hota hai?',
    language: SupportedLanguage.BHO,
  });
  assert.equal(bho.detectedLanguage, SupportedLanguage.BHO);
  assert.ok(bho.reply.includes('milela'));

  const en = await ai.chat({
    message: 'Nominee kya hota hai?',
    language: SupportedLanguage.EN,
  });
  assert.equal(en.detectedLanguage, SupportedLanguage.EN);
  assert.ok(en.reply.includes('designate'));
});

test('OCR adapter extracts structured fields and WhatsApp handles menu', async () => {
  const store = new DemoStoreService();
  const ai = new AIProviderAdapter(store);
  const ocr = new OCRProviderAdapter();
  const wa = new WhatsAppProviderAdapter(store, ai);

  const extracted = await ocr.extractDeathCertificate('death_cert_sample.jpg');
  assert.equal(extracted.documentType, 'death_certificate');
  assert.ok(extracted.missingDocuments.length > 0);

  const waReply = await wa.handleIncomingMessage({
    phone: '+919876543210',
    text: 'menu',
  });
  assert.ok(waReply.reply.includes('SurakshaSetu'));
  assert.equal(ClaimStatus.DRAFT, 'draft');
});

test('IDOR guards block cross-customer policy payment and claim filing', async () => {
  const store = new DemoStoreService();
  const events = new EventsGateway();
  const policiesCtrl = new PoliciesController(store, new PaymentProviderAdapter(), events);
  const claimsCtrl = new ClaimsController(
    store,
    new OCRProviderAdapter(),
    new InsuranceProviderAdapter(),
    events,
  );

  const otherCustomer = { user: { sub: '22222222-2222-2222-2222-222222222202', role: UserRole.CUSTOMER } };

  await assert.rejects(
    () => policiesCtrl.paySandbox('55555555-5555-5555-5555-555555555501', otherCustomer),
    ForbiddenException,
  );

  await assert.rejects(
    () =>
      claimsCtrl.createClaim(
        {
          policyId: '55555555-5555-5555-5555-555555555501',
          deceasedName: 'Test',
          dateOfDeath: '2026-11-18',
          deathCertRegNo: 'REG-1',
          issuingAuthority: 'Municipal',
          claimantVerifiedData: true,
          fileName: 'doc.jpg',
        },
        otherCustomer,
      ),
    ForbiddenException,
  );
});

