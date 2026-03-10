import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { randomBytes } from 'crypto';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class GiftCardsService {
  constructor(private prisma: PrismaService) {}

  /** Validate a gift card code and return balance if active. */
  async validate(tenantId: string, code: string): Promise<{ valid: boolean; balance: number; currency: string }> {
    const normalized = code?.trim().toUpperCase();
    if (!normalized) {
      return { valid: false, balance: 0, currency: 'KES' };
    }
    const gc = await this.prisma.giftCard.findUnique({
      where: { tenantId_code: { tenantId, code: normalized } },
    });
    if (!gc || gc.status !== 'active') {
      return { valid: false, balance: 0, currency: 'KES' };
    }
    const balance = Number(gc.remainingBalance);
    if (balance <= 0) {
      return { valid: false, balance: 0, currency: gc.currency };
    }
    if (gc.expiresAt && gc.expiresAt < new Date()) {
      return { valid: false, balance: 0, currency: gc.currency };
    }
    return { valid: true, balance, currency: gc.currency };
  }

  /** Apply gift card to an order total: returns amount to deduct (capped by balance and total). */
  async applyToOrder(
    tenantId: string,
    code: string,
    orderTotal: number,
  ): Promise<{ appliedAmount: number; remainingBalance: number; currency: string }> {
    const v = await this.validate(tenantId, code);
    if (!v.valid) {
      throw new BadRequestException('Invalid or expired gift card');
    }
    const appliedAmount = Math.min(v.balance, Math.max(0, orderTotal));
    const remainingBalance = v.balance - appliedAmount;
    return { appliedAmount, remainingBalance, currency: v.currency };
  }

  /** Deduct amount from gift card (call after order is created). */
  async deduct(tenantId: string, code: string, amount: number): Promise<void> {
    const normalized = code.trim().toUpperCase();
    const gc = await this.prisma.giftCard.findUnique({
      where: { tenantId_code: { tenantId, code: normalized } },
    });
    if (!gc || gc.status !== 'active') {
      throw new BadRequestException('Invalid or expired gift card');
    }
    const current = Number(gc.remainingBalance);
    const newBalance = Math.max(0, current - amount);
    await this.prisma.giftCard.update({
      where: { id: gc.id },
      data: {
        remainingBalance: newBalance,
        status: newBalance <= 0 ? 'used' : 'active',
      },
    });
  }

  /** Generate a unique code for this tenant. */
  private async generateUniqueCode(tenantId: string): Promise<string> {
    for (let i = 0; i < 10; i++) {
      const code = randomBytes(6).toString('hex').toUpperCase();
      const existing = await this.prisma.giftCard.findUnique({
        where: { tenantId_code: { tenantId, code } },
      });
      if (!existing) return code;
    }
    throw new Error('Could not generate unique gift card code');
  }

  /** Issue a new gift card (e.g. when a gift card product is purchased). */
  async issue(params: {
    tenantId: string;
    orderId: string;
    orderItemId: string;
    initialBalance: number;
    currency: string;
    recipientEmail?: string;
    message?: string;
  }): Promise<{ code: string; balance: number }> {
    const code = await this.generateUniqueCode(params.tenantId);
    await this.prisma.giftCard.create({
      data: {
        tenantId: params.tenantId,
        code,
        initialBalance: params.initialBalance,
        remainingBalance: params.initialBalance,
        currency: params.currency,
        status: 'active',
        orderId: params.orderId,
        orderItemId: params.orderItemId,
        recipientEmail: params.recipientEmail ?? null,
        message: params.message ?? null,
      },
    });
    return { code, balance: params.initialBalance };
  }
}
