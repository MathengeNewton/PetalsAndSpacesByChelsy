import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { GiftCardsService } from './gift-cards.service';
import { PrismaService } from '../prisma/prisma.service';

describe('GiftCardsService', () => {
  let service: GiftCardsService;

  const mockPrismaService = {
    giftCard: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GiftCardsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<GiftCardsService>(GiftCardsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validate', () => {
    it('should return invalid for empty code', async () => {
      const result = await service.validate('tenant-1', '');
      expect(result).toEqual({ valid: false, balance: 0, currency: 'KES' });
      expect(mockPrismaService.giftCard.findUnique).not.toHaveBeenCalled();
    });

    it('should return valid and balance for active card', async () => {
      mockPrismaService.giftCard.findUnique.mockResolvedValue({
        id: 'gc-1',
        tenantId: 'tenant-1',
        code: 'ABC123',
        status: 'active',
        remainingBalance: 1000,
        currency: 'KES',
        expiresAt: null,
      });

      const result = await service.validate('tenant-1', 'abc123');
      expect(result).toEqual({ valid: true, balance: 1000, currency: 'KES' });
      expect(mockPrismaService.giftCard.findUnique).toHaveBeenCalledWith({
        where: { tenantId_code: { tenantId: 'tenant-1', code: 'ABC123' } },
      });
    });

    it('should return invalid for used card', async () => {
      mockPrismaService.giftCard.findUnique.mockResolvedValue({
        status: 'used',
        remainingBalance: 0,
        currency: 'KES',
        expiresAt: null,
      });

      const result = await service.validate('tenant-1', 'USED99');
      expect(result.valid).toBe(false);
    });
  });

  describe('applyToOrder', () => {
    it('should throw for invalid code', async () => {
      mockPrismaService.giftCard.findUnique.mockResolvedValue(null);

      await expect(
        service.applyToOrder('tenant-1', 'INVALID', 500),
      ).rejects.toThrow(BadRequestException);
    });

    it('should return applied amount capped by order total', async () => {
      mockPrismaService.giftCard.findUnique.mockResolvedValue({
        id: 'gc-1',
        status: 'active',
        remainingBalance: 2000,
        currency: 'KES',
        expiresAt: null,
      });

      const result = await service.applyToOrder('tenant-1', 'CODE', 500);
      expect(result.appliedAmount).toBe(500);
      expect(result.remainingBalance).toBe(1500);
    });

    it('should cap applied amount by balance', async () => {
      mockPrismaService.giftCard.findUnique.mockResolvedValue({
        id: 'gc-1',
        status: 'active',
        remainingBalance: 100,
        currency: 'KES',
        expiresAt: null,
      });

      const result = await service.applyToOrder('tenant-1', 'CODE', 500);
      expect(result.appliedAmount).toBe(100);
      expect(result.remainingBalance).toBe(0);
    });
  });

  describe('deduct', () => {
    it('should update balance and set status to used when zero', async () => {
      mockPrismaService.giftCard.findUnique.mockResolvedValue({
        id: 'gc-1',
        tenantId: 'tenant-1',
        code: 'ABC',
        status: 'active',
        remainingBalance: 100,
      });
      mockPrismaService.giftCard.update.mockResolvedValue({});

      await service.deduct('tenant-1', 'abc', 100);

      expect(mockPrismaService.giftCard.update).toHaveBeenCalledWith({
        where: { id: 'gc-1' },
        data: { remainingBalance: 0, status: 'used' },
      });
    });
  });
});
