import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 1 minute between resends

@Injectable()
export class OtpService {
  constructor(private prisma: PrismaService) {}

  /** Generate and persist a fresh OTP for the given phone */
  async createOtp(phone: string): Promise<string> {
    // Enforce resend cooldown
    const recent = await this.prisma.otpCode.findFirst({
      where: {
        phone,
        createdAt: { gt: new Date(Date.now() - OTP_RESEND_COOLDOWN_MS) },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (recent) {
      const secondsLeft = Math.ceil(
        (OTP_RESEND_COOLDOWN_MS - (Date.now() - recent.createdAt.getTime())) / 1000,
      );
      throw new BadRequestException(
        `Подождите ${secondsLeft} сек. перед повторной отправкой`,
      );
    }

    // Invalidate old codes for this phone
    await this.prisma.otpCode.updateMany({
      where: { phone, used: false },
      data: { used: true },
    });

    const code = String(Math.floor(1000 + Math.random() * 9000)); // 4 digits
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await this.prisma.otpCode.create({ data: { phone, code, expiresAt } });
    return code;
  }

  /** Verify and mark the OTP as used. Returns true if valid. */
  async verifyOtp(phone: string, code: string): Promise<boolean> {
    const otp = await this.prisma.otpCode.findFirst({
      where: { phone, code, used: false },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp) throw new BadRequestException('Неверный код');
    if (otp.expiresAt < new Date())
      throw new BadRequestException('Код истёк. Запросите новый');

    await this.prisma.otpCode.update({
      where: { id: otp.id },
      data: { used: true },
    });
    return true;
  }
}
