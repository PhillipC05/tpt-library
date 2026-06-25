import { Controller, Get, Post, Patch, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { ImportExportService } from './import-export.service.js';

@ApiTags('Import/Export')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('import-export')
export class ImportExportController {
  constructor(private importExportService: ImportExportService) {}

  @Get()
  @RequirePermissions('*')
  @ApiOperation({ summary: 'List import/export jobs (admin only)' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('jobType') jobType?: string,
    @Query('status') status?: string,
    @Query('libraryId') libraryId?: string
  ) {
    return this.importExportService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, jobType, status, libraryId });
  }

  @Get(':id')
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Get import/export job by ID (admin only)' })
  async findOne(@Param('id') id: string) {
    return this.importExportService.findById(id);
  }

  @Post()
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Create import/export job (admin only)' })
  async create(@Body() dto: Record<string, unknown>) {
    return this.importExportService.create(dto);
  }

  @Patch(':id/cancel')
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Cancel import/export job (admin only)' })
  async cancel(@Param('id') id: string) {
    return this.importExportService.cancel(id);
  }
}
