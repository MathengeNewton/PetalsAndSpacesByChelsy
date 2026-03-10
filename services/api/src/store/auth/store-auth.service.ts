import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StoreAuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async findOrCreateFromGoogle(tenantId: string, profile: { id: string; email: string; displayName?: string }) {
    let customer = await this.prisma.customer.findFirst({
      where: { googleId: profile.id },
    });
    if (customer) {
      if (customer.tenantId !== tenantId) {
        throw new BadRequestException('This Google account is already linked to another shop');
      }
      return customer;
    }
    customer = await this.prisma.customer.findFirst({
      where: { tenantId, email: profile.email },
    });
    if (customer) {
      return this.prisma.customer.update({
        where: { id: customer.id },
        data: { googleId: profile.id, name: profile.displayName || customer.name },
      });
    }
    return this.prisma.customer.create({
      data: {
        tenantId,
        email: profile.email,
        name: profile.displayName || null,
        googleId: profile.id,
      },
    });
  }

  async findOrCreateFromFacebook(tenantId: string, profile: { id: string; email?: string; displayName?: string }) {
    if (!profile.email) {
      throw new BadRequestException('Facebook did not provide an email. Please use another sign-in method.');
    }
    let customer = await this.prisma.customer.findFirst({
      where: { facebookId: profile.id },
    });
    if (customer) {
      if (customer.tenantId !== tenantId) {
        throw new BadRequestException('This Facebook account is already linked to another shop');
      }
      return customer;
    }
    customer = await this.prisma.customer.findFirst({
      where: { tenantId, email: profile.email },
    });
    if (customer) {
      return this.prisma.customer.update({
        where: { id: customer.id },
        data: { facebookId: profile.id, name: profile.displayName || customer.name },
      });
    }
    return this.prisma.customer.create({
      data: {
        tenantId,
        email: profile.email,
        name: profile.displayName || null,
        facebookId: profile.id,
      },
    });
  }

  async register(tenantId: string, data: { email: string; password: string; name?: string; phone?: string }) {
    const existing = await this.prisma.customer.findFirst({
      where: { tenantId, email: data.email },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }
    const passwordHash = await bcrypt.hash(data.password, 10);
    return this.prisma.customer.create({
      data: {
        tenantId,
        email: data.email,
        passwordHash,
        name: data.name || null,
        phone: data.phone || null,
      },
    });
  }

  async login(tenantId: string, email: string, password: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { tenantId, email },
    });
    if (!customer || !customer.passwordHash) return null;
    const valid = await bcrypt.compare(password, customer.passwordHash);
    if (!valid) return null;
    return customer;
  }

  signToken(customer: { id: string; email: string; tenantId: string }) {
    const secret = this.configService.get<string>('STORE_JWT_SECRET') || this.configService.get<string>('JWT_SECRET');
    return this.jwtService.sign(
      { sub: customer.id, email: customer.email, tenantId: customer.tenantId, type: 'customer' },
      { secret, expiresIn: '7d' },
    );
  }

  async getProfile(customerId: string) {
    return this.prisma.customer.findUnique({
      where: { id: customerId },
      select: { id: true, email: true, name: true, phone: true, tenantId: true, createdAt: true },
    });
  }

  async getOrders(customerId: string, tenantId: string) {
    return this.prisma.order.findMany({
      where: { customerId, tenantId },
      include: {
        items: { include: { product: true, variant: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
