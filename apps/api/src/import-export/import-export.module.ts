import { Module } from '@nestjs/common';
import { ImportExportService } from './import-export.service.js';
import { ImportExportController } from './import-export.controller.js';

@Module({
  controllers: [ImportExportController],
  providers: [ImportExportService],
  exports: [ImportExportService]
})
export class ImportExportModule {}
