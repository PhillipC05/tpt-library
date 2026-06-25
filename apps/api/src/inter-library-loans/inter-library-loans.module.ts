import { Module } from '@nestjs/common';
import { InterLibraryLoansService } from './inter-library-loans.service.js';
import { InterLibraryLoansController } from './inter-library-loans.controller.js';
import { AuditModule } from '../audit/audit.module.js';

@Module({
  imports: [AuditModule],
  controllers: [InterLibraryLoansController],
  providers: [InterLibraryLoansService],
  exports: [InterLibraryLoansService]
})
export class InterLibraryLoansModule {}
