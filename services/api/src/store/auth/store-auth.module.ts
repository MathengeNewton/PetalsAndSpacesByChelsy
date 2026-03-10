import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from '../../prisma/prisma.module';
import { StoreAuthService } from './store-auth.service';
import { StoreAuthController } from './store-auth.controller';
import { CustomerJwtStrategy } from './strategies/customer-jwt.strategy';
import { GoogleStoreStrategy } from './strategies/google-store.strategy';
import { FacebookStoreStrategy } from './strategies/facebook-store.strategy';

@Module({
  imports: [
    PrismaModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('STORE_JWT_SECRET') || configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '7d' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [StoreAuthController],
  providers: [StoreAuthService, CustomerJwtStrategy, GoogleStoreStrategy, FacebookStoreStrategy],
  exports: [StoreAuthService],
})
export class StoreAuthModule {}
