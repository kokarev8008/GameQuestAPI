import test, { after, beforeEach, describe } from "node:test";
import req from "supertest";
import app from "../../app.js";
import { strict as assert } from "node:assert";
import { prisma } from "../../db/db.prisma.js";
import { truncateAndInsertSeedCategories, truncateAndInsertSeedQuests } from "../../dbHelpers/dbInit.prisma.js";
import categoryRepository from "../../repositories/categoryRepository.js";
import { ErrorModule } from "../../err/ErrorModule.js";

after(async () => await prisma.$disconnect());

describe("GET query to prisma", () => {
    beforeEach(async () => { 
        await truncateAndInsertSeedCategories();
        await truncateAndInsertSeedQuests();
    });

    test("GET 200 - findAll", async () => {
        const res = await req(app).get("/quest-categories");
        assert.ok(Array.isArray(res.body));
    });

    test("GET 200 - find category by quest id = 1", async () => {
        await categoryRepository.putCategoryIdByQuestId({questId: 1, newCategoryId: 1});
        
        const res = await req(app).get("/quests/1/category");
        
        assert.equal(res.status, 200);
        assert.equal(res.body.questId, 1);
        assert.equal(res.body.category.id, 1);
        assert.ok(res.body.category.name);
        assert.ok(res.body.category.createdAt);
    });

    test("GET 400 - id is NaN", async () => {
        const res = await req(app).get("/quests/abc/category");

        assert.equal(res.status, 400);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.invalidQuestIdText);
        assert.ok(res.body.error.details.id);
    });

    test("GET 404 - quest not found by id = 999", async () => {
        const res = await req(app).get("/quests/999/category");
        
        assert.equal(res.status, 404);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.questNotFoundText);
    });
});