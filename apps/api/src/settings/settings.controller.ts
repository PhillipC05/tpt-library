import { Controller, Get, Post, Patch, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { SettingsService } from './settings.service.js';

@ApiTags('Settings')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('settings')
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get()
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'List settings' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('libraryId') libraryId?: string,
    @Query('category') category?: string,
    @Query('scope') scope?: string
  ) {
    return this.settingsService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 50, libraryId, category, scope });
  }

  @Get('public/:libraryId')
  @ApiOperation({ summary: 'List public settings for a library' })
  async listPublic(@Param('libraryId') libraryId: string) {
    return this.settingsService.listPublic(libraryId);
  }

  @Get(':id')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'Get setting by ID' })
  async findOne(@Param('id') id: string) {
    return this.settingsService.findById(id);
  }

  @Post()
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Create setting (admin only)' })
  async create(@Body() dto: Record<string, unknown>) {
    return this.settingsService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Update setting (admin only)' })
  async update(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return this.settingsService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Delete setting (admin only)' })
  async remove(@Param('id') id: string) {
    return this.settingsService.delete(id);
  }
}
