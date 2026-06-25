import { Module } from '@nestjs/common';
import { AcquisitionsService } from './acquisitions.service.js';
import { AcquisitionsController } from './acquisitions.controller.js';
import { AuditModule } from '../audit/audit.module.js';

@Module({
  imports: [AuditModule],
  controllers: [AcquisitionsController],
  providers: [AcquisitionsService],
  exports: [AcquisitionsService]
})
export class AcquisitionsModule {}
