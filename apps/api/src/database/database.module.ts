import { Global, Module } from '@nestjs/common';
import { DbService } from './db.service';
import { DemoStoreService } from './demo-store.service';

@Global()
@Module({
  providers: [DbService, DemoStoreService],
  exports: [DbService, DemoStoreService],
})
export class DatabaseModule {}

