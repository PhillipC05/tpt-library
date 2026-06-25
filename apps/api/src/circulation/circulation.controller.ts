import { Controller, Get, Post, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { CirculationService } from './circulation.service.js';

@ApiTags('Circulation')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('circulation')
export class CirculationController {
  constructor(private circulationService: CirculationService) {}

  @Post('checkout')
  @RequirePermissions('circulation:write')
  @ApiOperation({ summary: 'Check out an item' })
  async checkout(
    @Body() dto: { libraryId: string; itemCopyId: string; patronId: string; branchId?: string; loanPeriodDays?: number },
    @CurrentUser() user: { sub: string }
  ) {
    return this.circulationService.checkout(dto, user.sub);
  }

  @Post('return')
  @RequirePermissions('circulation:write')
  @ApiOperation({ summary: 'Return an item' })
  async returnItem(
    @Body() dto: { loanId: string },
    @CurrentUser() user: { sub: string }
  ) {
    return this.circulationService.returnItem(dto, user.sub);
  }

  @Post('renew')
  @RequirePermissions('circulation:write')
  @ApiOperation({ summary: 'Renew a loan' })
  async renew(
    @Body() dto: { loanId: string },
    @CurrentUser() user: { sub: string }
  ) {
    return this.circulationService.renew(dto, user.sub);
  }

  @Get('loans')
  @RequirePermissions('circulation:read')
  @ApiOperation({ summary: 'List loans' })
  async listLoans(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('patronId') patronId?: string,
    @Query('status') status?: string
  ) {
    return this.circulationService.listLoans({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, patronId, status });
  }

  @Get('loans/:id')
  @RequirePermissions('circulation:read')
  @ApiOperation({ summary: 'Get loan by ID' })
  async findOne(@Param('id') id: string) {
    return this.circulationService.findLoanById(id);
  }
}
