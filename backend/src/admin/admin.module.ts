import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { SmsService } from '../auth/sms.service';

@Module({
  imports: [PrismaModule],
  providers: [AdminService, SmsService],
  controllers: [AdminController],
})
export class AdminModule {}
