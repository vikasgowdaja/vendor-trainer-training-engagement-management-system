import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SecurityController } from './security.controller';
import { SecurityService } from './security.service';
import { UsersModule } from '../users/users.module';
import { AccessStrategy } from './strategies/access.strategy';
import { RefreshStrategy } from './strategies/refresh.strategy';

@Module({
  imports: [
    ConfigModule,
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('jwt.accessSecret') ?? 'change_me_access',
        signOptions: { expiresIn: (configService.get<string>('jwt.accessExpiry') ?? '15m') as any },
      }),
    }),
  ],
  controllers: [SecurityController],
  providers: [SecurityService, AccessStrategy, RefreshStrategy],
  exports: [SecurityService],
})
export class SecurityModule {}