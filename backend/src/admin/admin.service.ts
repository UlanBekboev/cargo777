import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { STATUS_LABELS } from '../packages/packages.service';
import { SmsService } from '../auth/sms.service';
import * as XLSX from 'xlsx';

// WhatsApp notification text per status
const STATUS_NOTIFY: Record<string, string> = {
  pending:    '📦 Ваша посылка *{code}* зарегистрирована в системе КАРГО 777.',
  in_china:   '🏭 Ваша посылка *{code}* прибыла на склад в Китае (г. Иу).',
  in_transit: '✈️ Ваша посылка *{code}* отправлена и едет в Бишкек! Ожидайте в течение 15–20 дней.',
  in_bishkek: '📍 Ваша посылка *{code}* прибыла в Бишкек! Вы можете забрать её на нашем складе.\n🏠 Токолдош 3а',
  delivered:  '✅ Ваша посылка *{code}* выдана. Спасибо, что выбрали КАРГО 777! 🙏',
};

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private prisma: PrismaService,
    private sms: SmsService,
  ) {}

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

    const pkg = await this.prisma.package.update({
      where: { id },
      data: { status },
      include: {
        user: { select: { id: true, fullName: true, phone: true, uniqueCode: true } },
      },
    });

    // Send WhatsApp notification (fire-and-forget)
    const template = STATUS_NOTIFY[status];
    if (template && pkg.user?.phone) {
      const message = template.replace('{code}', pkg.trackCode);
      this.sms.sendNotification(pkg.user.phone, message).catch(err =>
        this.logger.error(`Notify failed for pkg ${pkg.trackCode}: ${err}`),
      );
    }

    return pkg;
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

  /** Export packages to Excel buffer */
  async exportPackages(): Promise<Buffer> {
    const packages = await this.prisma.package.findMany({
      include: { user: { select: { fullName: true, phone: true, uniqueCode: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const rows = packages.map(p => ({
      'Трек-код':       p.trackCode,
      'Товар':          p.itemName ?? '—',
      'Статус':         STATUS_LABELS[p.status]?.ru ?? p.status,
      'Клиент':         p.user.fullName,
      'Телефон':        '+' + p.user.phone,
      'Код клиента':    p.user.uniqueCode,
      'Дата добавления': new Date(p.createdAt).toLocaleDateString('ru-RU'),
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [
      { wch: 16 }, { wch: 24 }, { wch: 22 },
      { wch: 24 }, { wch: 16 }, { wch: 14 }, { wch: 16 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Посылки');
    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  }

  /** Export users to Excel buffer */
  async exportUsers(): Promise<Buffer> {
    const users = await this.prisma.user.findMany({
      include: { _count: { select: { packages: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const rows = users.map(u => ({
      'Код':          u.uniqueCode,
      'ФИО':          u.fullName,
      'Телефон':      '+' + u.phone,
      'Роль':         u.role,
      'Посылок':      u._count.packages,
      'Дата рег-ции': new Date(u.createdAt).toLocaleDateString('ru-RU'),
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [
      { wch: 14 }, { wch: 26 }, { wch: 16 },
      { wch: 8 },  { wch: 10 }, { wch: 14 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Клиенты');
    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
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
