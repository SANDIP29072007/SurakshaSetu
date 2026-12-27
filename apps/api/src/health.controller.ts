import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'surakshasetu-api',
      demoMode: process.env.DEMO_MODE !== 'false',
      timestamp: new Date().toISOString(),
    };
  }
}

