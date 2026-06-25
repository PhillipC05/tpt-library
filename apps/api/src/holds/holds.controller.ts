import { Controller, Get, Post, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { HoldsService } from './holds.service.js';

@ApiTags('Holds')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('holds')
export class HoldsController {
  constructor(private holdsService: HoldsService) {}

  @Post()
  @RequirePermissions('holds:create')
  @ApiOperation({ summary: 'Place a hold' })
  async placeHold(
    @Body() dto: { catalogRecordId: string; patronId: string; libraryId: string; branchId?: string },
    @CurrentUser() user: { sub: string }
  ) {
    return this.holdsService.placeHold(dto, user.sub);
  }

  @Post(':id/cancel')
  @RequirePermissions('holds:create')
  @ApiOperation({ summary: 'Cancel a hold' })
  async cancelHold(
    @Param('id') id: string,
    @CurrentUser() user: { sub: string }
  ) {
    return this.holdsService.cancelHold(id, user.sub);
  }

  @Post(':id/fulfill')
  @RequirePermissions('holds:manage')
  @ApiOperation({ summary: 'Fulfill a hold' })
  async fulfillHold(@Param('id') id: string) {
    return this.holdsService.fulfillHold(id);
  }

  @Get()
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'List holds' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('patronId') patronId?: string,
    @Query('status') status?: string,
    @Query('libraryId') libraryId?: string
  ) {
    return this.holdsService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, patronId, status, libraryId });
  }

  @Get(':id')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'Get hold by ID' })
  async findOne(@Param('id') id: string) {
    return this.holdsService.findById(id);
  }
}
