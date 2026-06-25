import { Controller, Get, Post, Patch, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { CatalogService } from './catalog.service.js';

@ApiTags('Catalog')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('catalog')
export class CatalogController {
  constructor(private catalogService: CatalogService) {}

  @Get()
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'List catalog records' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('libraryId') libraryId?: string,
    @Query('status') status?: string,
    @Query('recordType') recordType?: string,
    @Query('search') search?: string
  ) {
    return this.catalogService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, libraryId, status, recordType, search });
  }

  @Get(':id')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'Get catalog record by ID' })
  async findOne(@Param('id') id: string) {
    return this.catalogService.findById(id);
  }

  @Post()
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Create catalog record' })
  async create(@Body() dto: Record<string, unknown>) {
    return this.catalogService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Update catalog record' })
  async update(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return this.catalogService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Delete catalog record' })
  async remove(@Param('id') id: string) {
    return this.catalogService.delete(id);
  }
}
