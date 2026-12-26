import { prisma } from "../db/db.prisma.js";

export async function resetCategoryTable() {
    await prisma.$executeRawUnsafe('TRUNCATE TABLE "categories" RESTART IDENTITY CASCADE;');
}