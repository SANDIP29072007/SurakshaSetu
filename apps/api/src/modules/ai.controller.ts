import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { SupportedLanguage } from '@surakshasetu/shared';
import { AIProviderAdapter } from '../adapters/ai.adapter';
import { DemoStoreService } from '../database/demo-store.service';

class ChatDto {
  @IsString()
  message!: string;

  @IsOptional()
  @IsEnum(SupportedLanguage)
  language?: SupportedLanguage;

  @IsOptional()
  @IsNumber()
  @Min(0)
  monthlyIncomeInr?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  dependents?: number;

  @IsOptional()
  @IsString()
  conversationId?: string;
}

@Controller('ai')
export class AiController {
  constructor(
    private readonly ai: AIProviderAdapter,
    private readonly demoStore: DemoStoreService,
  ) {}

  @Post('chat')
  async chat(@Body() dto: ChatDto) {
    const result = await this.ai.chat({
      message: dto.message,
      language: dto.language,
      monthlyIncomeInr: dto.monthlyIncomeInr,
      dependents: dto.dependents,
    });

    let conv = this.demoStore.conversations.find(
      (c) => c.id === dto.conversationId,
    );
    if (!conv) {
      conv = {
        id: dto.conversationId || `conv-${Date.now()}`,
        channel: 'web',
        language: result.detectedLanguage,
        escalatedToHuman: result.escalateToHuman,
        messages: [],
      };
      this.demoStore.conversations.push(conv);
    }

    conv.messages.push(
      {
        id: `msg-${Date.now()}-u`,
        sender: 'user',
        language: result.detectedLanguage,
        text: dto.message,
        createdAt: new Date().toISOString(),
      },
      {
        id: `msg-${Date.now()}-b`,
        sender: 'bot',
        language: result.detectedLanguage,
        text: result.reply,
        createdAt: new Date().toISOString(),
      },
    );

    if (result.escalateToHuman) {
      conv.escalatedToHuman = true;
    }

    return {
      conversationId: conv.id,
      ...result,
    };
  }

  @Get('kb')
  getKnowledgeBase(@Query('q') q?: string) {
    if (!q) return this.demoStore.knowledgeBase;
    const lower = q.toLowerCase();
    return this.demoStore.knowledgeBase.filter(
      (d) =>
        d.title.toLowerCase().includes(lower) ||
        d.content.toLowerCase().includes(lower),
    );
  }
}

