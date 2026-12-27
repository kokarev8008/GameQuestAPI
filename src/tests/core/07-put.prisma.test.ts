import test, { after, beforeEach, describe } from "node:test";
import req from "supertest";
import app from "../../app.js";
import { strict as assert } from "node:assert";
import { prisma } from "../../db/db.prisma.js";
import { truncateAndInsertSeedCategories } from "../../dbHelpers/dbInit.prisma.js";
import { truncateAndInsertSeedQuests } from "../../dbHelpers/dbInit.prisma.js";
import questRepository from "../../repositories/questRepository.js";
import { Quest } from "../../generated/prisma/client.js";
import pool from "../../db/pool.js";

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
        const beforeQuest = await questRepository.getQuestById(1) as Quest; 
        const res = await req(app).put("/quests/1/category").send({ id: 1, categoryId: 1 });
        console.log(res.body);
        
        assert.equal(res.status, 200);
        assert.equal(res.body.id, beforeQuest.id);
        assert.ok(!beforeQuest.categoryId);
        assert.equal(res.body.categoryId, 1);

        const afterQuest = await questRepository.getQuestById(1) as Quest; 
        assert.equal(afterQuest.categoryId, 1);
    });
});