import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegistrationService } from './registration.service';
import { PasswordService } from './password.service';
import { OtpService } from './otp.service';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailModule } from '../../mail/mail.module';
import { CoreModule } from '../../core/core.module';
import { UserModule } from '../user/user.module';
import { RoleModule } from '../role/role.module';
import { JwtStrategy } from '../../core/strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule,
    MailModule,
    CoreModule,
    UserModule,
    RoleModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '24h',
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    RegistrationService,
    PasswordService,
    OtpService,
    JwtStrategy,
  ],
  exports: [
    AuthService,
    RegistrationService,
    PasswordService,
    OtpService,
    JwtModule,
    PassportModule,
  ],
})
export class AuthModule {}
