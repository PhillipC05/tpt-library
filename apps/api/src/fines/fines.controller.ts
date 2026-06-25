import { Controller, Get, Post, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { FinesService } from './fines.service.js';

@ApiTags('Fines')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('fines')
export class FinesController {
  constructor(private finesService: FinesService) {}

  @Post()
  @RequirePermissions('fines:read')
  @ApiOperation({ summary: 'Create a fine' })
  async create(
    @Body() dto: { patronId: string; libraryId: string; loanId?: string; amount: number; reason: string; dueAt?: string },
    @CurrentUser() user: { sub: string }
  ) {
    return this.finesService.createFine(dto, user.sub);
  }

  @Post(':id/waive')
  @RequirePermissions('fines:read')
  @ApiOperation({ summary: 'Waive a fine' })
  async waive(@Param('id') id: string, @CurrentUser() user: { sub: string }) {
    return this.finesService.waiveFine(id, user.sub);
  }

  @Get()
  @RequirePermissions('fines:read')
  @ApiOperation({ summary: 'List fines' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('patronId') patronId?: string,
    @Query('status') status?: string
  ) {
    return this.finesService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, patronId, status });
  }

  @Get(':id')
  @RequirePermissions('fines:read')
  @ApiOperation({ summary: 'Get fine by ID' })
  async findOne(@Param('id') id: string) {
    return this.finesService.findById(id);
  }
}
