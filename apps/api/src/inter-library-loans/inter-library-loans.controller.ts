import { Controller, Get, Post, Patch, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { InterLibraryLoansService } from './inter-library-loans.service.js';

@ApiTags('Inter-Library Loans')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('inter-library-loans')
export class InterLibraryLoansController {
  constructor(private illService: InterLibraryLoansService) {}

  @Get()
  @RequirePermissions('circulation:read')
  @ApiOperation({ summary: 'List inter-library loans' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('patronId') patronId?: string,
    @Query('status') status?: string,
    @Query('libraryId') libraryId?: string
  ) {
    return this.illService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, patronId, status, libraryId });
  }

  @Get(':id')
  @RequirePermissions('circulation:read')
  @ApiOperation({ summary: 'Get inter-library loan by ID' })
  async findOne(@Param('id') id: string) {
    return this.illService.findById(id);
  }

  @Post()
  @RequirePermissions('circulation:write')
  @ApiOperation({ summary: 'Create inter-library loan' })
  async create(@Body() dto: Record<string, unknown>) {
    return this.illService.create(dto);
  }

  @Patch(':id/status')
  @RequirePermissions('circulation:write')
  @ApiOperation({ summary: 'Update inter-library loan status' })
  async updateStatus(@Param('id') id: string, @Body() dto: { status: string; receivedDate?: string; returnedDate?: string }) {
    const updates: Record<string, unknown> = {};
    if (dto.receivedDate) updates.receivedDate = new Date(dto.receivedDate);
    if (dto.returnedDate) updates.returnedDate = new Date(dto.returnedDate);
    return this.illService.updateStatus(id, dto.status, updates);
  }
}
