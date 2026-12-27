import test, { after, beforeEach, describe } from "node:test";
import req from "supertest";
import app from "../../app.js";
import { strict as assert } from "node:assert";
import { prisma } from "../../db/db.prisma.js";
import { truncateAndInsertSeedCategories, truncateAndInsertSeedQuests } from "../../dbHelpers/dbInit.prisma.js";
import categoryRepository from "../../repositories/categoryRepository.js";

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
        assert.equal(res.body.id, 1);
        assert.equal(res.body.category.id, 1);
        assert.ok(res.body.category.name);
        assert.ok(res.body.category.createdAt);
    });
});