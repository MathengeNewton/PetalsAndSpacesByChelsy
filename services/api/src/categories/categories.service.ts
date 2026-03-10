import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MediaService } from '../media/media.service';
import type { BulkImportResult, BulkImportRowResult } from '@social-commerce/shared';

@Injectable()
export class CategoriesService {
  constructor(
    private prisma: PrismaService,
    private mediaService: MediaService,
  ) {}

  async findAll(tenantId: string) {
    const categories = await this.prisma.productCategory.findMany({
      where: { tenantId },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });
    return Promise.all(
      categories.map(async (c) => {
        const imageUrl = c.imageUrl ?? null;
        const imageUrlDisplay = imageUrl ? await this.mediaService.resolveMediaUrl(imageUrl) : null;
        return {
          ...c,
          imageUrl, // raw key/URL for saving
          imageUrlDisplay, // resolved URL for display
        };
      }),
    );
  }

  async create(tenantId: string, data: { name: string; slug?: string; order?: number; imageUrl?: string; featuredProductIds?: string[] }) {
    const slug =
      data.slug?.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') ||
      data.name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') ||
      'category';

    const existing = await this.prisma.productCategory.findFirst({
      where: { tenantId, slug },
    });
    if (existing) {
      throw new BadRequestException(`Category with slug "${slug}" already exists`);
    }

    const featuredIds = Array.isArray(data.featuredProductIds)
      ? data.featuredProductIds.slice(0, 5).filter((id) => typeof id === 'string' && id.trim())
      : undefined;

    return this.prisma.productCategory.create({
      data: {
        tenantId,
        name: data.name.trim(),
        slug,
        order: data.order ?? 0,
        imageUrl: data.imageUrl?.trim() || null,
        featuredProductIds: featuredIds?.length ? featuredIds : undefined,
      },
    });
  }

  async update(tenantId: string, id: string, data: { name?: string; slug?: string; order?: number; imageUrl?: string; featuredProductIds?: string[] }) {
    const existing = await this.prisma.productCategory.findFirst({
      where: { id, tenantId },
    });
    if (!existing) {
      throw new NotFoundException(`Category with id "${id}" not found`);
    }

    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name.trim();
    if (data.order !== undefined) updateData.order = data.order;
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl?.trim() || null;
    if (data.slug !== undefined) {
      const slug = data.slug.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || existing.slug;
      const slugExists = await this.prisma.productCategory.findFirst({
        where: { tenantId, slug, id: { not: id } },
      });
      if (slugExists) throw new BadRequestException(`Category with slug "${slug}" already exists`);
      updateData.slug = slug;
    }
    if (data.featuredProductIds !== undefined) {
      updateData.featuredProductIds = Array.isArray(data.featuredProductIds)
        ? data.featuredProductIds.slice(0, 5).filter((id) => typeof id === 'string' && id.trim())
        : null;
    }

    return this.prisma.productCategory.update({
      where: { id },
      data: updateData as Parameters<typeof this.prisma.productCategory.update>[0]['data'],
    });
  }

  async remove(tenantId: string, id: string) {
    const existing = await this.prisma.productCategory.findFirst({
      where: { id, tenantId },
    });
    if (!existing) {
      throw new NotFoundException(`Category with id "${id}" not found`);
    }

    await this.prisma.product.updateMany({
      where: { categoryId: id },
      data: { categoryId: null },
    });

    return this.prisma.productCategory.delete({
      where: { id },
    });
  }

  /** Bulk import: process each row, do not fail whole batch. */
  async bulkImport(
    tenantId: string,
    rows: Array<{ name: string; slug?: string; order?: number }>,
  ): Promise<BulkImportResult> {
    const results: BulkImportRowResult[] = [];
    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      const row = rows[rowIndex];
      try {
        const name = (row.name ?? '').trim();
        if (!name) {
          results.push({ rowIndex: rowIndex + 1, success: false, error: 'Name is required' });
          continue;
        }
        const created = await this.create(tenantId, {
          name,
          slug: row.slug?.trim() || undefined,
          order: row.order ?? rowIndex,
        });
        results.push({ rowIndex: rowIndex + 1, success: true, id: created.id });
      } catch (err: any) {
        results.push({
          rowIndex: rowIndex + 1,
          success: false,
          error: err?.message ?? String(err),
        });
      }
    }
    const succeeded = results.filter((r) => r.success).length;
    return {
      summary: { total: rows.length, succeeded, failed: rows.length - succeeded },
      results,
    };
  }
}
