import { Module } from '@nestjs/common';
import { DigitalAssetsService } from './digital-assets.service.js';
import { DigitalAssetsController } from './digital-assets.controller.js';

@Module({
  controllers: [DigitalAssetsController],
  providers: [DigitalAssetsService],
  exports: [DigitalAssetsService]
})
export class DigitalAssetsModule {}
