import type { Request, Response, NextFunction } from "express";
import categoryRepository from "../repositories/categoryRepository.js";
import { ErrorModule } from "../err/ErrorModule.js";

class CategoryController {
    async findCategoryByQuestId(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await categoryRepository.findCategoryByQuestId(Number(req.params.id));
            
            if (result === null) {
                return next(new ErrorModule(404, "quest not found", { questId: Number(req.params.id) }));
            }

            return res.status(200).send(result);
        } catch (error) {
            return next(error);            
        }
    }

    async findAllCategories(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await categoryRepository.findAllCategories();
            
            return res.status(200).send(result);
            
        } catch (error) {
            return next(error);
        }
    }

    async createCategory(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await categoryRepository.createCategory(req.body.name);
    
            return res.status(201).send(result);
        } catch (error) {
            return next(error);            
        }
    }

    async putCategoryIdByQuestId(req: Request, res: Response, next: NextFunction) {
        const categoryId = req.body.categoryId;

        try {
            const result = await categoryRepository.putCategoryIdByQuestId({
                questId: Number(req.params.id), 
                newCategoryId: categoryId === null ? null : Number(categoryId),
            });

            return res.status(200).send(result); 
            
        } catch (error) {
            return next(error);
        }
    }
}

export default new CategoryController();