import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { HealthController } from './health.controller';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { AdaptersModule } from './adapters/adapters.module';
import { EventsGateway } from './events/events.gateway';
import { AiController } from './modules/ai.controller';
import { AgentsController } from './modules/agents.controller';
import { ProductsController } from './modules/products.controller';
import { PoliciesController } from './modules/policies.controller';
import { ClaimsController } from './modules/claims.controller';
import { WhatsAppController } from './modules/whatsapp.controller';
import { PortalsController } from './modules/portals.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
    ]),
    DatabaseModule,
    AuthModule,
    AdaptersModule,
  ],
  controllers: [
    HealthController,
    AiController,
    AgentsController,
    ProductsController,
    PoliciesController,
    ClaimsController,
    WhatsAppController,
    PortalsController,
  ],
  providers: [
    EventsGateway,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
