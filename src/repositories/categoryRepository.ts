import { prisma } from "../db/db.prisma.js";
import { ErrorModule } from "../err/ErrorModule.js";
import { Prisma } from "../generated/prisma/client.js";

interface IQuestCategoryIds {
    questId: number, 
    newCategoryId: number | null
}

class CategoryRepository {
    async findCategoryByQuestId(questId: number) {
        try {
            const result = await prisma.quest.findUnique({
                where: { id: questId },
                select: { id: true, category: true },
            });
            
            if (result !== null && result.category === null) {
                return { category: result.category };
            }
    
            return result;
        } catch (error) {
            throw new ErrorModule(500, "Internal Error in db", null);            
        }
    }

    async findAllCategories() {
        try {
            const result = await prisma.category.findMany({
                orderBy: { id: "asc" },
            });
    
            return result;
        } catch (error) {
            throw new ErrorModule(500, "Internal error in db", null);            
        }
    }
    
    async createCategory(name: string) {
        try {
            const result = await prisma.category.create({
                data: {
                    name,
                },
            });
    
            return result;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                throw new ErrorModule(409, "This category already exist", { name: name });
            }

            throw new ErrorModule(500, "Internal error in db", null);            
        }
    }

    async putCategoryIdByQuestId(ids: IQuestCategoryIds) {
        try {
            const result = await prisma.quest.update({
                where: { id: ids.questId },
                data: { categoryId: ids.newCategoryId },
                select: { id: true, categoryId: true },
            });

            return result;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                switch (error.code) {
                    case "P2025": 
                        throw new ErrorModule(404, "not found quest", { questId: ids.questId });
                    
                    case "P2003":
                        throw new ErrorModule(404, "category not found (foreign key constraint failed)", { categoryId: ids.newCategoryId });
                    
                    default: 
                        throw new ErrorModule(500, "Interanl error in db (PrismaClientKnownRequestError)", null);
                }
            }

            throw new ErrorModule(500, "Interanl error in db", null);            
        }
    }
}

export default new CategoryRepository();