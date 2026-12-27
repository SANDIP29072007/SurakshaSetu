import { Global, Module } from '@nestjs/common';
import { AIProviderAdapter } from './ai.adapter';
import { OCRProviderAdapter } from './ocr.adapter';
import { WhatsAppProviderAdapter } from './whatsapp.adapter';
import {
  InsuranceProviderAdapter,
  PaymentProviderAdapter,
} from './insurance.adapter';

@Global()
@Module({
  providers: [
    AIProviderAdapter,
    OCRProviderAdapter,
    WhatsAppProviderAdapter,
    InsuranceProviderAdapter,
    PaymentProviderAdapter,
  ],
  exports: [
    AIProviderAdapter,
    OCRProviderAdapter,
    WhatsAppProviderAdapter,
    InsuranceProviderAdapter,
    PaymentProviderAdapter,
  ],
})
export class AdaptersModule {}

