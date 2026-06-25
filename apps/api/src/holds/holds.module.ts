import { Module } from '@nestjs/common';
import { HoldsService } from './holds.service.js';
import { HoldsController } from './holds.controller.js';
import { AuditModule } from '../audit/audit.module.js';

@Module({
  imports: [AuditModule],
  controllers: [HoldsController],
  providers: [HoldsService],
  exports: [HoldsService]
})
export class HoldsModule {}
