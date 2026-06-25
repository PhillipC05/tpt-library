import { Controller, Get, Post, Patch, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { ItemCopiesService } from './item-copies.service.js';

@ApiTags('Item Copies')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('item-copies')
export class ItemCopiesController {
  constructor(private itemCopiesService: ItemCopiesService) {}

  @Get()
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'List item copies' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('catalogRecordId') catalogRecordId?: string,
    @Query('branchId') branchId?: string,
    @Query('status') status?: string,
    @Query('libraryId') libraryId?: string
  ) {
    return this.itemCopiesService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, catalogRecordId, branchId, status, libraryId });
  }

  @Get(':id')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'Get item copy by ID' })
  async findOne(@Param('id') id: string) {
    return this.itemCopiesService.findById(id);
  }

  @Post()
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Create item copy' })
  async create(@Body() dto: Record<string, unknown>) {
    return this.itemCopiesService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Update item copy' })
  async update(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return this.itemCopiesService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Delete item copy' })
  async remove(@Param('id') id: string) {
    return this.itemCopiesService.delete(id);
  }
}
