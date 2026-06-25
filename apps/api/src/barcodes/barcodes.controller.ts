import { Controller, Get, Post, Patch, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { BarcodesService } from './barcodes.service.js';

@ApiTags('Barcodes')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('barcodes')
export class BarcodesController {
  constructor(private barcodesService: BarcodesService) {}

  @Get('lookup/:value')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'Look up barcode by value' })
  async lookup(@Param('value') value: string) {
    return this.barcodesService.lookupByValue(value);
  }

  @Get()
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'List barcodes' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('barcodeType') barcodeType?: string,
    @Query('status') status?: string
  ) {
    return this.barcodesService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, barcodeType, status });
  }

  @Post()
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Create barcode' })
  async create(@Body() dto: Record<string, unknown>) {
    return this.barcodesService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Update barcode' })
  async update(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return this.barcodesService.update(id, dto);
  }
}
