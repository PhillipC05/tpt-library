import { Module } from '@nestjs/common';
import { CirculationService } from './circulation.service.js';
import { CirculationController } from './circulation.controller.js';
import { AuditModule } from '../audit/audit.module.js';

@Module({
  imports: [AuditModule],
  controllers: [CirculationController],
  providers: [CirculationService],
  exports: [CirculationService]
})
export class CirculationModule {}
