import { Controller, Get, Post, Patch, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { AcquisitionsService } from './acquisitions.service.js';

@ApiTags('Acquisitions')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('acquisitions')
export class AcquisitionsController {
  constructor(private acquisitionsService: AcquisitionsService) {}

  @Get('vendors')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'List vendors' })
  async listVendors(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('libraryId') libraryId?: string,
    @Query('status') status?: string
  ) {
    return this.acquisitionsService.listVendors({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, libraryId, status });
  }

  @Get('vendors/:id')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'Get vendor by ID' })
  async findVendor(@Param('id') id: string) {
    return this.acquisitionsService.findVendorById(id);
  }

  @Post('vendors')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Create vendor' })
  async createVendor(@Body() dto: Record<string, unknown>) {
    return this.acquisitionsService.createVendor(dto);
  }

  @Patch('vendors/:id')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Update vendor' })
  async updateVendor(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return this.acquisitionsService.updateVendor(id, dto);
  }

  @Get('purchase-orders')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'List purchase orders' })
  async listPurchaseOrders(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('libraryId') libraryId?: string,
    @Query('status') status?: string,
    @Query('vendorId') vendorId?: string
  ) {
    return this.acquisitionsService.listPurchaseOrders({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, libraryId, status, vendorId });
  }

  @Get('purchase-orders/:id')
  @RequirePermissions('catalog:read')
  @ApiOperation({ summary: 'Get purchase order by ID' })
  async findPurchaseOrder(@Param('id') id: string) {
    return this.acquisitionsService.findPurchaseOrderById(id);
  }

  @Post('purchase-orders')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Create purchase order' })
  async createPurchaseOrder(@Body() dto: Record<string, unknown>) {
    return this.acquisitionsService.createPurchaseOrder(dto);
  }

  @Patch('purchase-orders/:id')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Update purchase order' })
  async updatePurchaseOrder(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return this.acquisitionsService.updatePurchaseOrder(id, dto);
  }

  @Post('purchase-orders/:id/items')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Add item to purchase order' })
  async addItem(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return this.acquisitionsService.addPurchaseOrderItem(id, dto);
  }

  @Patch('purchase-orders/items/:itemId')
  @RequirePermissions('catalog:write')
  @ApiOperation({ summary: 'Update purchase order item' })
  async updateItem(@Param('itemId') itemId: string, @Body() dto: Record<string, unknown>) {
    return this.acquisitionsService.updatePurchaseOrderItem(itemId, dto);
  }
}
