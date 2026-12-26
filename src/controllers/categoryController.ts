import type { Request, Response, NextFunction } from "express";
import categoryRepository from "../repositories/categoryRepository.js";

class CategoryController {
    async findCategoryByQuestId(req: Request, res: Response, next: NextFunction) {
        const result = await categoryRepository.findCategoryByQuestId(Number(req.params.id));

        return res.status(200).send(result);
    }

    async findAllCategories(req: Request, res: Response, next: NextFunction) {
        const result = await categoryRepository.findAllCategories();
        
        return res.status(200).send(result);
    }

    async createCategory(req: Request, res: Response, next: NextFunction) {
        const result = await categoryRepository.createCategory(req.body.name);

        return res.status(201).send(result);
    }

    async putCategoryIdByQuestId(req: Request, res: Response, next: NextFunction) {
        const categoryId = req.params.categoryId;

        const result = await categoryRepository.putCategoryIdByQuestId({
            questId: Number(req.params.id), 
            newCategoryId: categoryId === null ? null : Number(categoryId),
        });

        return res.status(200).send(result); 
    }
}

export default new CategoryController();