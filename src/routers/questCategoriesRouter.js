import { Router } from "express";
import categoryController from "../controllers/categoryController.js";
import dataBodyQuestValidService from "../validation/body/DataBodyQuestValidService.js";
import dataBodyCategoryValidService from "../validation/body/DataBodyCategoryValidService.js";

const router = Router();

router.get("/quest-categories", (req, res, next) => 
    categoryController.findAllCategories(req, res, next));
router.get("/quests/:id/category", 
    (req, res, next) => dataBodyQuestValidService.idValidMiddleware(req, res, next),
    (req, res, next) => categoryController.findCategoryByQuestId(req, res, next));

router.post("/quest-categories", 
    (req, res, next) => dataBodyCategoryValidService.postInspector(req, res, next),
    (req, res, next) => categoryController.createCategory(req, res, next));

router.put("/quests/:id/category", 
    (req, res, next) => dataBodyQuestValidService.idValidMiddleware(req, res, next),
    (req, res, next) => dataBodyCategoryValidService.putInspector(req, res, next),
    (req, res, next) => categoryController.putCategoryIdByQuestId(req, res, next));

export default router;