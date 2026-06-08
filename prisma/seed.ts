import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await hash("Admin@123456", 12);
  const staffPassword = await hash("Staff@123456", 12);

  await prisma.user.upsert({
    where: { email: "admin@mochius.local" },
    update: {},
    create: {
      email: "admin@mochius.local",
      name: "MoChiUS Admin",
      passwordHash: adminPassword,
      role: "ADMIN"
    }
  });

  await prisma.user.upsert({
    where: { email: "staff@mochius.local" },
    update: {},
    create: {
      email: "staff@mochius.local",
      name: "MoChiUS Staff",
      passwordHash: staffPassword,
      role: "STAFF"
    }
  });

  const skincare = await prisma.category.upsert({
    where: { slug: "skincare" },
    update: {},
    create: {
      name: "Skincare",
      slug: "skincare",
      description: "Chăm sóc da nhập khẩu"
    }
  });

  const makeup = await prisma.category.upsert({
    where: { slug: "makeup" },
    update: {},
    create: {
      name: "Makeup",
      slug: "makeup",
      description: "Trang điểm và phụ kiện"
    }
  });

  await prisma.supplier.upsert({
    where: { code: "NCC-JP-001" },
    update: {},
    create: {
      code: "NCC-JP-001",
      name: "Tokyo Beauty Wholesale",
      phone: "+81 90 0000 1111",
      email: "sales@tokyobeauty.example",
      address: "Tokyo, Japan",
      note: "Nguồn hàng Nhật"
    }
  });

  await prisma.supplier.upsert({
    where: { code: "NCC-KR-001" },
    update: {},
    create: {
      code: "NCC-KR-001",
      name: "Seoul Cosmetic Hub",
      phone: "+82 10 2222 3333",
      email: "contact@seoulcosmetic.example",
      address: "Seoul, Korea",
      note: "Nguồn hàng Hàn Quốc"
    }
  });

  const sampleProducts = [
    {
      sku: "MC-SK-001",
      barcode: "893000000001",
      name: "Serum dưỡng ẩm Mochi Glow 30ml",
      description: "Serum cấp ẩm, phù hợp bán offline và livestream",
      categoryId: skincare.id,
      costPrice: 125000,
      sellingPrice: 219000,
      stock: 30,
      minStock: 8
    },
    {
      sku: "MC-SK-002",
      barcode: "893000000002",
      name: "Kem chống nắng Daily UV 50ml",
      description: "Sản phẩm bán chạy trên TikTok Shop",
      categoryId: skincare.id,
      costPrice: 98000,
      sellingPrice: 179000,
      stock: 20,
      minStock: 6
    },
    {
      sku: "MC-MK-001",
      barcode: "893000000003",
      name: "Son tint Velvet Mini",
      description: "Màu son dễ bán theo combo",
      categoryId: makeup.id,
      costPrice: 52000,
      sellingPrice: 99000,
      stock: 45,
      minStock: 10
    }
  ];

  for (const product of sampleProducts) {
    await prisma.product.upsert({
      where: { sku: product.sku },
      update: {},
      create: {
        ...product,
        status: "ACTIVE"
      }
    });
  }

}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
