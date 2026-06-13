import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { STATUS_LABELS } from '../packages/packages.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getAllPackages(search?: string, status?: string) {
    return this.prisma.package.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(search
          ? {
              OR: [
                { trackCode: { contains: search } },
                { itemName:  { contains: search } },
                { user: { fullName:  { contains: search } } },
                { user: { uniqueCode:{ contains: search } } },
                { user: { phone:     { contains: search } } },
              ],
            }
          : {}),
      },
      include: {
        user: { select: { id: true, fullName: true, phone: true, uniqueCode: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async updateStatus(id: number, status: string) {
    if (!STATUS_LABELS[status]) throw new Error('Неверный статус');
    return this.prisma.package.update({
      where: { id },
      data: { status },
      include: {
        user: { select: { id: true, fullName: true, phone: true, uniqueCode: true } },
      },
    });
  }

  async getStats() {
    const [users, packages, byStatus] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.package.count(),
      this.prisma.package.groupBy({ by: ['status'], _count: { status: true } }),
    ]);

    const statusCounts: Record<string, number> = {};
    for (const row of byStatus) {
      statusCounts[row.status] = row._count.status;
    }

    return { users, packages, byStatus: statusCounts };
  }

  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true, fullName: true, phone: true, uniqueCode: true, role: true, createdAt: true,
        _count: { select: { packages: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async makeAdmin(userId: number) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { role: 'ADMIN' },
      select: { id: true, fullName: true, phone: true, role: true },
    });
  }

  /** Admin adds a package to a specific user (found by uniqueCode or phone) */
  async addPackageForUser(query: string, trackCode: string, itemName?: string, status?: string) {
    // Normalize phone if looks like phone
    const digits = query.replace(/\D/g, '');
    const normalizedPhone = digits.startsWith('996')
      ? digits
      : digits.startsWith('0')
      ? '996' + digits.slice(1)
      : null;

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { uniqueCode: { equals: query.toUpperCase() } },
          ...(normalizedPhone ? [{ phone: normalizedPhone }] : []),
        ],
      },
    });

    if (!user) throw new Error('Клиент не найден. Проверьте код или телефон.');

    return this.prisma.package.create({
      data: {
        trackCode: trackCode.trim(),
        itemName:  itemName?.trim() || null,
        status:    STATUS_LABELS[status] ? status : 'pending',
        userId:    user.id,
      },
      include: {
        user: { select: { id: true, fullName: true, phone: true, uniqueCode: true } },
      },
    });
  }

  /** Find user by code or phone (for admin search) */
  async findUser(query: string) {
    const digits = query.replace(/\D/g, '');
    const normalizedPhone = digits.startsWith('996')
      ? digits
      : digits.startsWith('0')
      ? '996' + digits.slice(1)
      : null;

    return this.prisma.user.findFirst({
      where: {
        OR: [
          { uniqueCode: { contains: query.toUpperCase() } },
          ...(normalizedPhone ? [{ phone: { contains: normalizedPhone } }] : []),
          { fullName: { contains: query } },
        ],
      },
      select: { id: true, fullName: true, phone: true, uniqueCode: true },
    });
  }
}
