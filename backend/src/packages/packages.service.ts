import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePackageDto } from './dto/create-package.dto';

export const STATUS_LABELS: Record<string, { ru: string; ky: string; color: string }> = {
  pending:     { ru: 'Ожидает отправки',    ky: 'Жөнөтүлүүнү күтүүдө', color: 'gray'   },
  in_china:    { ru: 'На складе в Китае',   ky: 'Кытайдагы кампада',    color: 'blue'   },
  in_transit:  { ru: 'В пути',              ky: 'Жолдо',                color: 'yellow' },
  in_bishkek:  { ru: 'Прибыл в Бишкек',    ky: 'Бишкекте жетти',       color: 'purple' },
  delivered:   { ru: 'Выдан',               ky: 'Берилди',              color: 'green'  },
};

@Injectable()
export class PackagesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreatePackageDto) {
    return this.prisma.package.create({
      data: { ...dto, userId },
    });
  }

  async findAll(userId: number) {
    return this.prisma.package.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async delete(userId: number, id: number) {
    const pkg = await this.prisma.package.findFirst({ where: { id, userId } });
    if (!pkg) throw new NotFoundException('Посылка не найдена');
    return this.prisma.package.delete({ where: { id } });
  }

  // Admin: update status
  async updateStatus(id: number, status: string) {
    if (!STATUS_LABELS[status]) throw new NotFoundException('Неверный статус');
    return this.prisma.package.update({ where: { id }, data: { status } });
  }

  getStatuses() {
    return STATUS_LABELS;
  }

  // Public: find package by track code (no auth needed)
  async findByTrackCode(trackCode: string) {
    const pkg = await this.prisma.package.findFirst({
      where: { trackCode: trackCode.toUpperCase() },
      include: {
        user: { select: { fullName: true } },
      },
    });
    if (!pkg) throw new NotFoundException('Посылка не найдена');
    return {
      trackCode: pkg.trackCode,
      itemName:  pkg.itemName,
      status:    pkg.status,
      createdAt: pkg.createdAt,
      ownerName: pkg.user.fullName,
      statusLabel: STATUS_LABELS[pkg.status] ?? { ru: pkg.status, ky: pkg.status, color: 'gray' },
    };
  }
}
