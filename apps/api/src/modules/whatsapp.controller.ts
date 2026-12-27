import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Post,
  Query,
} from '@nestjs/common';
import { IsEnum, IsOptional, IsString, Matches } from 'class-validator';
import { SupportedLanguage } from '@surakshasetu/shared';
import { WhatsAppProviderAdapter } from '../adapters/whatsapp.adapter';

class SimulateWhatsAppDto {
  @IsString()
  @Matches(/^\+?\d{10,15}$/)
  phone!: string;

  @IsString()
  text!: string;

  @IsOptional()
  @IsEnum(SupportedLanguage)
  language?: SupportedLanguage;
}

@Controller('whatsapp')
export class WhatsAppController {
  constructor(private readonly whatsapp: WhatsAppProviderAdapter) {}

  @Get('webhook')
  verifyWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    const expected =
      process.env.WHATSAPP_VERIFY_TOKEN || 'surakshasetu-verify-token';
    if (mode === 'subscribe' && token === expected) {
      return challenge;
    }
    throw new ForbiddenException('Webhook verification failed');
  }

  @Post('webhook')
  async receiveWebhook(
    @Body() body: { phone?: string; text?: string },
    @Headers('x-hub-signature-256') signature?: string,
  ) {
    const raw = JSON.stringify(body);
    if (!this.whatsapp.verifyWebhookSignature(raw, signature)) {
      throw new ForbiddenException('Invalid WhatsApp signature');
    }
    return this.whatsapp.handleIncomingMessage({
      phone: body.phone || '+919876543210',
      text: body.text || 'menu',
    });
  }

  @Post('simulate')
  simulate(@Body() dto: SimulateWhatsAppDto) {
    return this.whatsapp.handleIncomingMessage({
      phone: dto.phone,
      text: dto.text,
      language: dto.language,
    });
  }
}

