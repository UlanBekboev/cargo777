import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { OtpService } from './otp.service';
import { SmsService } from './sms.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private otp: OtpService,
    private sms: SmsService,
  ) {}

  // Normalize phone: 0505570405 → 996505570405
  private normalizePhone(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('996')) return digits;
    if (digits.startsWith('0'))   return '996' + digits.slice(1);
    return '996' + digits;
  }

  // KG-ABC-12345
  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const letters = Array.from({ length: 3 }, () =>
      chars[Math.floor(Math.random() * chars.length)],
    ).join('');
    const nums = Math.floor(10000 + Math.random() * 90000);
    return `KG-${letters}-${nums}`;
  }

  /** Step 1: send OTP to phone */
  async sendOtp(rawPhone: string) {
    const phone = this.normalizePhone(rawPhone);

    // Check if already registered
    const exists = await this.prisma.user.findUnique({ where: { phone } });
    if (exists) {
      throw new ConflictException('Пользователь с таким номером уже существует');
    }

    const code   = await this.otp.createOtp(phone);
    const result = await this.sms.sendOtp(phone, code);

    // In dev mode return code so frontend can show it
    return {
      message: 'Код отправлен',
      ...(result.devCode ? { devCode: result.devCode } : {}),
    };
  }

  /** Step 2: verify OTP + create account */
  async register(dto: RegisterDto) {
    const phone = this.normalizePhone(dto.phone);

    // Verify OTP first
    await this.otp.verifyOtp(phone, dto.otpCode);

    const exists = await this.prisma.user.findUnique({ where: { phone } });
    if (exists) {
      throw new ConflictException('Пользователь с таким номером уже существует');
    }

    const hashed = await bcrypt.hash(dto.password, 10);

    // Ensure unique code is truly unique
    let uniqueCode: string;
    let codeExists = true;
    while (codeExists) {
      uniqueCode = this.generateCode();
      const found = await this.prisma.user.findUnique({ where: { uniqueCode } });
      codeExists = !!found;
    }

    const user = await this.prisma.user.create({
      data: {
        phone,
        fullName: dto.fullName,
        password: hashed,
        uniqueCode,
      },
    });

    const token = this.jwt.sign({ sub: user.id, phone: user.phone, role: user.role });
    return { token, user: this.sanitize(user) };
  }

  async login(dto: LoginDto) {
    const phone = this.normalizePhone(dto.phone);

    const user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) throw new UnauthorizedException('Неверный номер или пароль');

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('Неверный номер или пароль');

    const token = this.jwt.sign({ sub: user.id, phone: user.phone, role: user.role });
    return { token, user: this.sanitize(user) };
  }

  async getMe(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return this.sanitize(user);
  }

  async changePassword(userId: number, oldPass: string, newPass: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const valid = await bcrypt.compare(oldPass, user.password);
    if (!valid) throw new UnauthorizedException('Неверный текущий пароль');

    const hashed = await bcrypt.hash(newPass, 10);
    await this.prisma.user.update({ where: { id: userId }, data: { password: hashed } });
    return { message: 'Пароль изменён' };
  }

  private sanitize(user: any) {
    const { password, ...safe } = user;
    return safe;
  }
}
