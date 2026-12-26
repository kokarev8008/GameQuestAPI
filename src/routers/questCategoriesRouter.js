import { Router } from "express";
import categoryController from "../controllers/categoryController.js";

const router = Router();

router.get("/quest-categories", (req, res, next) => 
    categoryController.findAllCategories(req, res, next));
router.get("/quests/:id/category", (req, res, next) => 
    categoryController.findCategoryByQuestId(req, res, next));

router.post("/quest-categories", (req, res, next) => 
    categoryController.createCategory(req, res, next));

router.put("/quests/:id/category", (req, res, next) => 
    categoryController.putCategoryIdByQuestId(req, res, next));

export default router;