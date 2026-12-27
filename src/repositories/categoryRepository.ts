import { prisma } from "../db/db.prisma.js";

interface IQuestCategoryIds {
    questId: number, 
    newCategoryId: number | null
}

class CategoryRepository {
    async findCategoryByQuestId(questId: number) {
        const result = await prisma.quest.findUnique({
            where: { id: questId },
            select: { id: true, category: true },
        });

        if (result !== null && result.category === null) {
            return { category: result.category };
        }

        return result;
    }

    async findAllCategories() {
        const result = await prisma.category.findMany({
            orderBy: { id: "asc" },
        });

        return result;
    }

    async createCategory(name: string) {
        const result = await prisma.category.create({
            data: {
                name,
            },
        });

        return result;
    }

    async putCategoryIdByQuestId(ids: IQuestCategoryIds) {
        const result = await prisma.quest.update({
            where: { id: ids.questId },
            data: { categoryId: ids.newCategoryId },
            select: { id: true, categoryId: true },
        });

        return result;
    }
}

export default new CategoryRepository();