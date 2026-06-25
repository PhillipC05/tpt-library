import { Controller, Get, Post, Patch, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { EventsService } from './events.service.js';

@ApiTags('Events')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('events')
export class EventsController {
  constructor(private eventsService: EventsService) {}

  @Get()
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'List events' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('libraryId') libraryId?: string,
    @Query('status') status?: string,
    @Query('eventType') eventType?: string
  ) {
    return this.eventsService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, libraryId, status, eventType });
  }

  @Get(':id')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'Get event by ID' })
  async findOne(@Param('id') id: string) {
    return this.eventsService.findById(id);
  }

  @Post()
  @RequirePermissions('events:manage')
  @ApiOperation({ summary: 'Create event' })
  async create(@Body() dto: Record<string, unknown>) {
    return this.eventsService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('events:manage')
  @ApiOperation({ summary: 'Update event' })
  async update(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return this.eventsService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('events:manage')
  @ApiOperation({ summary: 'Delete event' })
  async remove(@Param('id') id: string) {
    return this.eventsService.delete(id);
  }

  @Post(':id/register')
  @RequirePermissions('events:register')
  @ApiOperation({ summary: 'Register for event' })
  async register(@Param('id') id: string, @Body() dto: { patronId: string }) {
    return this.eventsService.register(id, dto.patronId);
  }

  @Post(':id/cancel-registration')
  @RequirePermissions('events:register')
  @ApiOperation({ summary: 'Cancel event registration' })
  async cancelRegistration(@Param('id') id: string, @Body() dto: { patronId: string }) {
    return this.eventsService.cancelRegistration(id, dto.patronId);
  }

  @Post(':id/check-in')
  @RequirePermissions('events:manage')
  @ApiOperation({ summary: 'Check in to event' })
  async checkIn(@Param('id') id: string, @Body() dto: { patronId: string }) {
    return this.eventsService.checkIn(id, dto.patronId);
  }
}
