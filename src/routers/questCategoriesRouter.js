import { Router } from "express";

const router = Router();

router.get("/quest-categories", (req, res, next) => {});
router.get("/quests/:id/category", (req, res, next) => {});

router.post("/quest-categories", (req, res, next) => {});

router.put("/quests/:id/category", (req, res, next) => {});

export default router;