import { Controller, Get, Post, Patch, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { NotificationsService } from './notifications.service.js';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Get()
  @RequirePermissions('account:read')
  @ApiOperation({ summary: 'List notifications' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('patronId') patronId?: string,
    @Query('userId') userId?: string,
    @Query('status') status?: string,
    @Query('template') template?: string
  ) {
    return this.notificationsService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, patronId, userId, status, template });
  }

  @Get(':id')
  @RequirePermissions('account:read')
  @ApiOperation({ summary: 'Get notification by ID' })
  async findOne(@Param('id') id: string) {
    return this.notificationsService.findById(id);
  }

  @Post()
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Create notification (admin only)' })
  async create(@Body() dto: Record<string, unknown>) {
    return this.notificationsService.create(dto);
  }

  @Patch(':id/status')
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Update notification status (admin only)' })
  async updateStatus(@Param('id') id: string, @Body() dto: { status: string }) {
    return this.notificationsService.updateStatus(id, dto.status);
  }
}
