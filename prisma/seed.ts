import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function clearBusinessData() {
  await prisma.inventoryLog.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.stockImportItem.deleteMany();
  await prisma.stockImport.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.supplier.deleteMany();
}

async function main() {
  await clearBusinessData();

  const adminPassword = await hash("Admin@123456", 12);
  const staffPassword = await hash("Staff@123456", 12);

  await prisma.user.upsert({
    where: { email: "admin@mochius.local" },
    update: {
      name: "MoChiUS Admin",
      passwordHash: adminPassword,
      role: "ADMIN",
      isActive: true
    },
    create: {
      email: "admin@mochius.local",
      name: "MoChiUS Admin",
      passwordHash: adminPassword,
      role: "ADMIN"
    }
  });

  await prisma.user.upsert({
    where: { email: "staff@mochius.local" },
    update: {
      name: "MoChiUS Staff",
      passwordHash: staffPassword,
      role: "STAFF",
      isActive: true
    },
    create: {
      email: "staff@mochius.local",
      name: "MoChiUS Staff",
      passwordHash: staffPassword,
      role: "STAFF"
    }
  });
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
