import { prisma } from "../db/db.prisma.js";
import * as fs from "node:fs/promises";
import path from "node:path";

export async function truncateCategoryTable() {
    await prisma.$executeRawUnsafe('TRUNCATE TABLE "categories" RESTART IDENTITY CASCADE;');
}

export async function truncateAndInsertSeedCategories() {
    const sqlSeed = await fs.readFile(path.join(process.cwd(), "database", "seed.categories.sql"), "utf-8");
    await prisma.$executeRawUnsafe(sqlSeed);
}

export async function truncateAndInsertSeedQuests() {
    const sqlSeed = await fs.readFile(path.join(process.cwd(), "database", "seed.sql"), "utf-8");
    await prisma.$executeRawUnsafe(sqlSeed);
}
