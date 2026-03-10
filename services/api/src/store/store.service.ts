import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MediaService } from '../media/media.service';

@Injectable()
export class StoreService {
  constructor(
    private prisma: PrismaService,
    private mediaService: MediaService,
  ) {}

  async getCategories(
    tenantId?: string,
    withProductCount?: boolean,
    withFeatured?: boolean,
  ) {
    if (!tenantId) return [];

    const categories = await this.prisma.productCategory.findMany({
      where: { tenantId },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
      include:
        withProductCount
          ? { _count: { select: { products: true } } }
          : undefined,
    });
    return Promise.all(
      categories.map(async (c) => {
        const imageUrl = c.imageUrl
          ? await this.mediaService.resolveMediaUrl(c.imageUrl)
          : null;
        const base: Record<string, unknown> = {
          id: c.id,
          name: c.name,
          slug: c.slug,
          order: c.order,
          imageUrl,
        };
        if (withProductCount && '_count' in c) {
          base.productCount = (c as { _count?: { products: number } })._count?.products ?? 0;
        }
        if (withFeatured && c.featuredProductIds && Array.isArray(c.featuredProductIds)) {
          const ids = c.featuredProductIds as string[];
          if (ids.length > 0) {
            const featured = await this.prisma.product.findMany({
              where: { id: { in: ids }, tenantId, status: 'published' },
              select: {
                id: true,
                slug: true,
                title: true,
                listPrice: true,
                images: {
                  take: 1,
                  orderBy: { order: 'asc' },
                  include: { media: true },
                },
              },
            });
            base.featuredProducts = await Promise.all(
              featured.map(async (p) => {
                const firstImg = p.images[0]?.media;
                const imageUrlResolved = firstImg
                  ? await this.mediaService.resolveMediaUrl(firstImg.url)
                  : null;
                return {
                  id: p.id,
                  slug: p.slug,
                  title: p.title,
                  listPrice: p.listPrice != null ? Number(p.listPrice) : null,
                  imageUrl: imageUrlResolved,
                };
              }),
            );
          }
        }
        return base;
      }),
    );
  }

  async getProducts(options: {
    page: number;
    limit: number;
    search?: string;
    categoryId?: string;
    categorySlug?: string;
    minPrice?: number;
    maxPrice?: number;
    supplierId?: string;
    tenantId?: string;
    occasion?: string;
    recipient?: string;
    sort?: string;
    color?: string;
  }) {
    const where: Record<string, unknown> = {
      status: 'published',
    };

    if (options.tenantId) {
      (where as { tenantId: string }).tenantId = options.tenantId;
    }

    if (options.categoryId) {
      (where as { categoryId: string }).categoryId = options.categoryId;
    }

    if (options.categorySlug) {
      const cat = await this.prisma.productCategory.findFirst({
        where: { slug: options.categorySlug },
        select: { id: true },
      });
      if (cat) (where as { categoryId: string }).categoryId = cat.id;
    }

    if (options.supplierId) {
      (where as { supplierId: string }).supplierId = options.supplierId;
    }

    if (options.minPrice != null || options.maxPrice != null) {
      (where as { listPrice: Record<string, number> }).listPrice = {};
      if (options.minPrice != null) (where.listPrice as Record<string, number>).gte = options.minPrice;
      if (options.maxPrice != null) (where.listPrice as Record<string, number>).lte = options.maxPrice;
    }

    const orConditions: Array<{ title?: { contains: string; mode: 'insensitive' }; description?: { contains: string; mode: 'insensitive' } }> = [];
    if (options.search) {
      const term = options.search.trim();
      orConditions.push(
        { title: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      );
    }
    if (options.occasion) {
      const term = options.occasion.trim();
      orConditions.push(
        { title: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      );
    }
    if (options.recipient) {
      const term = options.recipient.trim();
      orConditions.push(
        { title: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      );
    }
    if (options.color) {
      const term = options.color.trim();
      orConditions.push(
        { title: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      );
    }
    if (orConditions.length > 0) {
      (where as { OR: typeof orConditions }).OR = orConditions;
    }

    const skip = (options.page - 1) * options.limit;
    const sortKey = options.sort === 'price-asc' ? 'listPrice' : options.sort === 'price-desc' ? 'listPrice' : 'createdAt';
    const sortOrder = options.sort === 'price-asc' ? 'asc' : 'desc';

    const [productsRaw, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: options.limit,
        include: {
          supplier: true,
          category: { select: { id: true, name: true, slug: true } },
          variants: true,
          images: {
            include: {
              media: true,
            },
            orderBy: {
              order: 'asc',
            },
            take: 1,
          },
        },
        orderBy: {
          [sortKey]: sortOrder,
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    const products = await Promise.all(
      productsRaw.map(async (p) => ({
        ...p,
        images: await Promise.all(
          (p.images ?? []).map(async (img) => ({
            ...img,
            media: img.media
              ? {
                  ...img.media,
                  url: await this.mediaService.resolveMediaUrl(img.media.url),
                }
              : null,
          })),
        ),
      })),
    );

    return {
      products,
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        totalPages: Math.ceil(total / options.limit),
      },
    };
  }

  async getProduct(slug: string, tenantId?: string) {
    const where: any = {
      slug,
      status: 'published',
    };

    if (tenantId) {
      where.tenantId = tenantId;
    }

    const product = await this.prisma.product.findFirst({
      where,
      include: {
        supplier: true,
        variants: true,
        images: {
          include: {
            media: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with slug "${slug}" not found`);
    }

    // Ensure variants are loaded (workaround if include was ever filtered or not applied)
    if (product.variants.length === 0) {
      const withVariants = await this.prisma.product.findUnique({
        where: { id: product.id },
        select: { variants: true },
      });
      if (withVariants?.variants?.length) {
        (product as { variants: typeof withVariants.variants }).variants = withVariants.variants;
      }
    }

    const resolvedImages = await Promise.all(
      (product.images ?? []).map(async (img) => ({
        ...img,
        media: img.media
          ? {
              ...img.media,
              url: await this.mediaService.resolveMediaUrl(img.media.url),
            }
          : null,
      })),
    );

    return { ...product, images: resolvedImages };
  }

  async getOrderByPublicId(publicId: string) {
    const order = await this.prisma.order.findUnique({
      where: { publicId },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`Order with publicId "${publicId}" not found`);
    }

    return {
      publicId: order.publicId,
      status: order.status,
      total: Number(order.total),
      currency: order.currency,
      customerName: order.customerName,
      createdAt: order.createdAt,
      items: order.items.map((item) => ({
        productName: item.product?.title ?? 'Unknown',
        variantName: item.variant?.name ?? null,
        variantSku: item.variant?.sku ?? null,
        quantity: item.quantity,
        price: Number(item.price),
      })),
    };
  }

  async submitContact(tenantId: string, data: { name: string; phone: string; message: string }) {
    const { name, phone, message } = data;
    if (!name?.trim() || !phone?.trim() || !message?.trim()) {
      throw new Error('Name, phone, and message are required');
    }
    return this.prisma.contactMessage.create({
      data: {
        tenantId,
        name: name.trim(),
        phone: phone.trim(),
        message: message.trim(),
      },
    });
  }
}
