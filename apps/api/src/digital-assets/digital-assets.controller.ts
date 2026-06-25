import { Controller, Get, Post, Patch, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { DigitalAssetsService } from './digital-assets.service.js';

@ApiTags('Digital Assets')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('digital-assets')
export class DigitalAssetsController {
  constructor(private digitalAssetsService: DigitalAssetsService) {}

  @Get()
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'List digital assets' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('catalogRecordId') catalogRecordId?: string,
    @Query('assetType') assetType?: string,
    @Query('status') status?: string
  ) {
    return this.digitalAssetsService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, catalogRecordId, assetType, status });
  }

  @Get(':id')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'Get digital asset by ID' })
  async findOne(@Param('id') id: string) {
    return this.digitalAssetsService.findById(id);
  }

  @Post()
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Create digital asset' })
  async create(@Body() dto: Record<string, unknown>) {
    return this.digitalAssetsService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Update digital asset' })
  async update(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return this.digitalAssetsService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Delete digital asset' })
  async remove(@Param('id') id: string) {
    return this.digitalAssetsService.delete(id);
  }
}
