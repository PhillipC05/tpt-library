import { Module } from '@nestjs/common';
import { BarcodesService } from './barcodes.service.js';
import { BarcodesController } from './barcodes.controller.js';

@Module({
  controllers: [BarcodesController],
  providers: [BarcodesService],
  exports: [BarcodesService]
})
export class BarcodesModule {}
