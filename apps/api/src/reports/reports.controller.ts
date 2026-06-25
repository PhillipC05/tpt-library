import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { ReportsService } from './reports.service.js';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('reports')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('circulation')
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Circulation report (admin only)' })
  async circulation(@Query('libraryId') libraryId?: string) {
    return this.reportsService.circulationReport(libraryId);
  }

  @Get('inventory')
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Inventory report (admin only)' })
  async inventory(@Query('libraryId') libraryId?: string) {
    return this.reportsService.inventoryReport(libraryId);
  }

  @Get('patrons')
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Patron report (admin only)' })
  async patrons(@Query('libraryId') libraryId?: string) {
    return this.reportsService.patronReport(libraryId);
  }

  @Get('fines')
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Fines report (admin only)' })
  async fines(@Query('libraryId') libraryId?: string) {
    return this.reportsService.finesReport(libraryId);
  }

  @Get('events')
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Events report (admin only)' })
  async events(@Query('libraryId') libraryId?: string) {
    return this.reportsService.eventsReport(libraryId);
  }
}
