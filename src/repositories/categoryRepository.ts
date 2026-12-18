import { prisma } from "../db/db.prisma.js";

interface IQuestCategoryIds {
    questId: number, 
    newCategoryId: number | null
}

class CategoryRepository {
    async findCategoryByQuestId(questId: number) {
        const result = await prisma.quests.findUnique({
            where: { id: questId },
            select: { id: true, category: true },
        });

        return result;
    }

    async findAllCategories() {
        const result = await prisma.categories.findMany({
            orderBy: { id: "asc" },
        });

        return result;
    }

    async createCategory(name: string) {
        const result = await prisma.categories.create({
            data: {
                name,
            },
        });

        return result;
    }

    async putCategoryIdByQuestId(ids: IQuestCategoryIds) {
        const result = await prisma.quests.update({
            where: { id: ids.questId },
            data: { categoryId: ids.newCategoryId },
            select: { id: true, categoryId: true },
        });

        return result;
    }
}

export default new CategoryRepository();