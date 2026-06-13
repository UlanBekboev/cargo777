import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { PackagesModule } from './packages/packages.module';
import { PrismaModule } from './prisma/prisma.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [PrismaModule, AuthModule, PackagesModule, AdminModule],
})
export class AppModule {}
