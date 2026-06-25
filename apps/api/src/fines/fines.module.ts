import { Module } from '@nestjs/common';
import { FinesService } from './fines.service.js';
import { FinesController } from './fines.controller.js';
import { AuditModule } from '../audit/audit.module.js';

@Module({
  imports: [AuditModule],
  controllers: [FinesController],
  providers: [FinesService],
  exports: [FinesService]
})
export class FinesModule {}
