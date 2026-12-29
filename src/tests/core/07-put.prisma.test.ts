import test, { after, beforeEach, describe } from "node:test";
import req from "supertest";
import app from "../../app.js";
import { strict as assert } from "node:assert";
import { prisma } from "../../db/db.prisma.js";
import { truncateAndInsertSeedCategories } from "../../dbHelpers/dbInit.prisma.js";
import { truncateAndInsertSeedQuests } from "../../dbHelpers/dbInit.prisma.js";
import questRepository, { QuestLegacy } from "../../repositories/questRepository.js";
import pool from "../../db/pool.js";
import { ErrorModule } from "../../err/ErrorModule.js";

pool.options.database = process.env.DB_TEST_DATABASE;

after(async () => { 
    await prisma.$disconnect();
    await pool.end();
});

describe("PUT query to prisma", () => {
    beforeEach(async () => { 
        await truncateAndInsertSeedCategories();
        await truncateAndInsertSeedQuests();
    });
    
    test("PUT 200 - update successful: quest by id = 1 in category by id = 1", async () => {
        const beforeQuest = await questRepository.getQuestById(1) as QuestLegacy; 
        const res = await req(app).put("/quests/1/category").send({ categoryId: 1 });
        
        assert.equal(res.status, 200);
        assert.equal(res.body.questId, beforeQuest.id);
        assert.equal(res.body.categoryId, 1);
    });

    test("PUT 200 - update with category null", async () => {
        const beforeRes = await req(app).put("/quests/1/category").send({ categoryId: 1 });
        const afterRes = await req(app).put("/quests/1/category").send({ categoryId: null });
        
        assert.equal(afterRes.status, 200);
        assert.notEqual(beforeRes.body.categoryId, afterRes.body.categoryId);
        assert.equal(afterRes.body.categoryId, null);
    });

    test("PUT 400 - type isnt number(abc)", async () => {
        const res = await req(app).put("/quests/1/category").send({ categoryId: "abc" });
        
        assert.equal(res.status, 400);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.validErrorText);
        assert.ok(res.body.error.details.categoryId);
    }); 

    test("PUT 400 - type string but value is number", async () => {
        const res = await req(app).put("/quests/1/category").send({ categoryId: "1" });
        
        assert.equal(res.status, 400);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.validErrorText);
        assert.ok(res.body.error.details.categoryId);
    }); 

    test("PUT 404 - quest not found by id = 999", async () => {
        const res = await req(app).put("/quests/999/category").send({ categoryId: 1 });
        
        assert.equal(res.status, 404);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.questNotFoundText);
        assert.equal(res.body.error.details.questId, 999);
    });

    test("PUT 404 - category not found by id = 999", async () => {
        const res = await req(app).put("/quests/1/category").send({ categoryId: 999 });
        
        assert.equal(res.status, 404);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.categoryNotFoundText);
        assert.equal(res.body.error.details.categoryId, 999);
    });

});