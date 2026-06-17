import {
  Controller, Get, Patch, Post, Body, Param, Query, Res,
  UseGuards, ParseIntPipe, BadRequestException,
} from '@nestjs/common';
import { Response } from 'express';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../auth/admin.guard';

@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private admin: AdminService) {}

  /** GET /api/admin/stats */
  @Get('stats')
  getStats() {
    return this.admin.getStats();
  }

  /** GET /api/admin/packages?search=...&status=... */
  @Get('packages')
  getPackages(
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    return this.admin.getAllPackages(search, status);
  }

  /** PATCH /api/admin/packages/:id/status */
  @Patch('packages/:id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: string,
  ) {
    return this.admin.updateStatus(id, status);
  }

  /** GET /api/admin/users */
  @Get('users')
  getUsers() {
    return this.admin.getAllUsers();
  }

  /** PATCH /api/admin/users/:id/make-admin */
  @Patch('users/:id/make-admin')
  makeAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.admin.makeAdmin(id);
  }

  /** GET /api/admin/find-user?q=... */
  @Get('find-user')
  findUser(@Query('q') q: string) {
    if (!q) throw new BadRequestException('q is required');
    return this.admin.findUser(q);
  }

  /** GET /api/admin/export/packages */
  @Get('export/packages')
  async exportPackages(@Res() res: Response) {
    const buffer = await this.admin.exportPackages();
    const date   = new Date().toISOString().slice(0, 10);
    (res as any).set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="packages-${date}.xlsx"`,
      'Content-Length': buffer.length,
    });
    (res as any).end(buffer);
  }

  /** GET /api/admin/export/users */
  @Get('export/users')
  async exportUsers(@Res() res: Response) {
    const buffer = await this.admin.exportUsers();
    const date   = new Date().toISOString().slice(0, 10);
    (res as any).set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="users-${date}.xlsx"`,
      'Content-Length': buffer.length,
    });
    (res as any).end(buffer);
  }

  /** POST /api/admin/packages/add-for-user */
  @Post('packages/add-for-user')
  addPackageForUser(
    @Body('userQuery') userQuery: string,
    @Body('trackCode') trackCode: string,
    @Body('itemName')  itemName?: string,
    @Body('status')    status?: string,
  ) {
    if (!userQuery || !trackCode) throw new BadRequestException('userQuery и trackCode обязательны');
    return this.admin.addPackageForUser(userQuery, trackCode, itemName, status);
  }
}
