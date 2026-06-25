import { Module } from '@nestjs/common';
import { ItemCopiesService } from './item-copies.service.js';
import { ItemCopiesController } from './item-copies.controller.js';

@Module({
  controllers: [ItemCopiesController],
  providers: [ItemCopiesService],
  exports: [ItemCopiesService]
})
export class ItemCopiesModule {}
