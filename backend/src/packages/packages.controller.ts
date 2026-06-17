import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { PackagesService } from './packages.service';
import { CreatePackageDto } from './dto/create-package.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('packages')
export class PackagesController {
  constructor(private packages: PackagesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Request() req, @Body() dto: CreatePackageDto) {
    return this.packages.create(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Request() req) {
    return this.packages.findAll(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  delete(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.packages.delete(req.user.id, id);
  }

  @Get('statuses')
  getStatuses() {
    return this.packages.getStatuses();
  }

  // ── Public tracking — no auth required ──────────────────────────
  @Get('track/:code')
  trackByCode(@Param('code') code: string) {
    return this.packages.findByTrackCode(code);
  }
}
