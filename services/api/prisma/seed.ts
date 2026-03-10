import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create tenant - Petals and Spaces by Chelsy (single company)
  const tenant = await prisma.tenant.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: { name: 'Petals and Spaces by Chelsy' },
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Petals and Spaces by Chelsy',
    },
  });

  // Create single client/workspace
  const client = await prisma.client.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: { name: 'Petals and Spaces by Chelsy' },
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      tenantId: tenant.id,
      name: 'Petals and Spaces by Chelsy',
    },
  });

  // Create admin user (admin@petalsandspaces.com / admin123)
  const passwordHash = await bcrypt.hash('admin123', 10);
  const existingAdmin = await prisma.user.findFirst({
    where: { email: { in: ['admin@petalsandspaces.com', 'admin@demo.com'] }, tenantId: tenant.id },
  });
  const adminUser = existingAdmin
    ? await prisma.user.update({
        where: { id: existingAdmin.id },
        data: { email: 'admin@petalsandspaces.com', passwordHash, name: 'Admin', role: 'admin' },
      })
    : await prisma.user.create({
        data: {
          tenantId: tenant.id,
          email: 'admin@petalsandspaces.com',
          passwordHash,
          name: 'Admin',
          role: 'admin',
        },
      });

  // Create membership
  await prisma.membership.upsert({
    where: {
      userId_clientId: {
        userId: adminUser.id,
        clientId: client.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      clientId: client.id,
      role: 'admin',
    },
  });

  // Create staff user (limited access: posts, products, orders)
  const staffPasswordHash = await bcrypt.hash('staff123', 10);
  const staffUser = await prisma.user.upsert({
    where: { email: 'staff@demo.com' },
    update: { role: 'staff' },
    create: {
      tenantId: tenant.id,
      email: 'staff@demo.com',
      passwordHash: staffPasswordHash,
      name: 'Staff User',
      role: 'staff',
    },
  });
  await prisma.membership.upsert({
    where: {
      userId_clientId: {
        userId: staffUser.id,
        clientId: client.id,
      },
    },
    update: {},
    create: {
      userId: staffUser.id,
      clientId: client.id,
      role: 'staff',
    },
  });

  // Flower-shop categories (nav sections: Flowers, Gift Hampers, Cards, etc.)
  const catFlowers = await prisma.productCategory.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'flowers' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Flowers',
      slug: 'flowers',
      order: 0,
    },
  });
  await prisma.productCategory.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'gift-hampers' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Gift Hampers',
      slug: 'gift-hampers',
      order: 1,
    },
  });
  await prisma.productCategory.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'gift-cards' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Gift Cards',
      slug: 'gift-cards',
      order: 2,
    },
  });
  await prisma.productCategory.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'cards' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Cards',
      slug: 'cards',
      order: 3,
    },
  });
  await prisma.productCategory.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'scented-candles' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Scented Candles',
      slug: 'scented-candles',
      order: 4,
    },
  });
  await prisma.productCategory.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'chocolates' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Chocolates',
      slug: 'chocolates',
      order: 5,
    },
  });
  await prisma.productCategory.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'corporate-gifts' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Corporate Gifts',
      slug: 'corporate-gifts',
      order: 6,
    },
  });
  await prisma.productCategory.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'for-her' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'For Her',
      slug: 'for-her',
      order: 7,
    },
  });
  await prisma.productCategory.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'for-him' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'For Him',
      slug: 'for-him',
      order: 8,
    },
  });
  const catApparel = await prisma.productCategory.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'apparel' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Apparel',
      slug: 'apparel',
      order: 9,
    },
  });

  // Create demo supplier (required for products)
  const supplier = await prisma.supplier.upsert({
    where: { id: '00000000-0000-0000-0000-000000000004' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000004',
      tenantId: tenant.id,
      name: 'Demo Supplier',
      email: 'supplier@demo.com',
    },
  });

  // Create or update demo products (idempotent)
  const product1 = await prisma.product.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'demo-t-shirt' },
    },
    update: {
      title: 'Demo T-Shirt',
      description: 'A cool demo t-shirt for testing the platform',
      price: 29.99,
      supplyPrice: 15,
      minSellPrice: 25,
      listPrice: 29.99,
      status: 'published',
    },
    create: {
      tenantId: tenant.id,
      supplierId: supplier.id,
      categoryId: catApparel.id,
      title: 'Demo T-Shirt',
      description: 'A cool demo t-shirt for testing the platform',
      price: 29.99,
      currency: 'KES',
      supplyPrice: 15,
      minSellPrice: 25,
      listPrice: 29.99,
      slug: 'demo-t-shirt',
      status: 'published',
      variants: {
        create: [
          { sku: 'TSHIRT-SM-BLUE', name: 'Size: Small, Color: Blue', stock: 10 },
          { sku: 'TSHIRT-MD-BLUE', name: 'Size: Medium, Color: Blue', stock: 15 },
          { sku: 'TSHIRT-LG-BLUE', name: 'Size: Large, Color: Blue', stock: 8 },
        ],
      },
    },
  });

  const product2 = await prisma.product.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'demo-hoodie' },
    },
    update: {
      title: 'Demo Hoodie',
      description: 'A warm demo hoodie perfect for any occasion',
      price: 59.99,
      supplyPrice: 30,
      minSellPrice: 50,
      listPrice: 59.99,
      status: 'published',
    },
    create: {
      tenantId: tenant.id,
      supplierId: supplier.id,
      categoryId: catApparel.id,
      title: 'Demo Hoodie',
      description: 'A warm demo hoodie perfect for any occasion',
      price: 59.99,
      currency: 'KES',
      supplyPrice: 30,
      minSellPrice: 50,
      listPrice: 59.99,
      slug: 'demo-hoodie',
      status: 'published',
      variants: {
        create: [
          { sku: 'HOODIE-MD-BLACK', name: 'Size: Medium, Color: Black', stock: 5 },
          { sku: 'HOODIE-LG-BLACK', name: 'Size: Large, Color: Black', stock: 7 },
        ],
      },
    },
  });

  // Optional: set featured products for Flowers category (for mega-menu "Our Favs")
  await prisma.productCategory.update({
    where: { id: catFlowers.id },
    data: { featuredProductIds: [product1.id, product2.id] },
  });

  // Create demo draft post only if none exists for this client (idempotent)
  let draftPost = await prisma.post.findFirst({
    where: { clientId: client.id, status: 'draft' },
    orderBy: { createdAt: 'desc' },
  });
  if (!draftPost) {
    draftPost = await prisma.post.create({
    data: {
      tenantId: tenant.id,
      clientId: client.id,
      status: 'draft',
      captions: {
        create: [
          {
            platform: 'instagram' as const,
            caption: 'New collection just dropped! ✨ Check the link in bio',
            includeLink: true,
          },
          {
            platform: 'tiktok',
            caption: 'New products available now! 🛍️',
            includeLink: true,
          },
        ],
      },
      products: {
        create: [
          {
            productId: product1.id,
            isPrimary: true,
          },
          {
            productId: product2.id,
            isPrimary: false,
          },
        ],
      },
    },
    });
  }

  console.log('Seed data created:');
  console.log(`- Tenant: ${tenant.name} (${tenant.id})`);
  console.log(`- Client: ${client.name} (${client.id})`);
  console.log(`- Admin User: ${adminUser.email} (${adminUser.id})`);
  console.log(`- Staff User: ${staffUser.email} (${staffUser.id})`);

  console.log(`- Products: ${product1.title}, ${product2.title}`);
  console.log(`- Draft Post: ${draftPost.id}`);
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
