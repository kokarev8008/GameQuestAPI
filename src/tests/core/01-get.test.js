import test, { after, afterEach, before, describe } from "node:test";
import { strict as assert } from "node:assert";
import req from "supertest";
import { ErrorModule } from "../../err/ErrorModule.js";
import app from "../../app.js";
import { dbTableTruncateAndCreateSeedQuest, dbTableQuestAndCategoriesInit } from "../../dbHelpers/dbInit.pool.js";
import pool from "../../db/pool.ts";
import questRepository from "../../repositories/questRepository.ts";

pool.options.database = process.env.DB_TEST_DATABASE;

after(() => pool.end());

test("db is a test database", async () => {
    try {
        const res = await pool.query("SELECT current_database() AS db_name");
        assert.equal(res.rows[0].db_name, process.env.DB_TEST_DATABASE);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
});

describe("GET", () => {
    before(async () => {
        await dbTableQuestAndCategoriesInit(pool);
        await dbTableTruncateAndCreateSeedQuest(pool);
    });

    afterEach(async () => {
        await dbTableTruncateAndCreateSeedQuest(pool);
    });

    test("/quests returns an array", async () => {
        const res = await req(app).get("/quests");
        
        assert.equal(res.status, 200);
        assert.ok(Array.isArray(res.body));
    });
    
    test("/quests/1 returns an object", async () => {
        const res = await req(app).get("/quests/1");
        
        assert.equal(res.status, 200);
        assert.ok(res.body);
    });
    
    test("/quests/abc and /quests/0 return 400 + INVALID_QUEST_ID", async () => {
        const resString = await req(app).get("/quests/abc");
        const resNumber = await req(app).get("/quests/0");
        
        assert.equal(resString.status, 400);
        assert.equal(resNumber.status, 400);
    
        assert.equal(resString.body.error.code, ErrorModule.errCodesText.invalidQuestIdText);
        assert.equal(resNumber.body.error.code, ErrorModule.errCodesText.invalidQuestIdText);
    });
    
    test("/quests/999 return 404 + QUEST_NOT_FOUND", async () => {
        const res = await req(app).get("/quests/999");
    
        assert.equal(res.status, 404);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.questNotFoundText);
    });
    
    test("/unknown return 404 + ROUTE_NOT_FOUND", async () => {
        const res = await req(app).get("/unknown");
    
        assert.equal(res.status, 404);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.routeNotFoundText);
    });
    
    describe("/quests?query", () => {
        describe("difficulty", () => {
            test("200 - valid (easy)", async () => {
                const res = await req(app).get("/quests?difficulty=easy");
                
                assert.equal(res.status, 200);
                assert.ok(res.body.every((item) => item.difficulty === "easy"));
            });
        
            test("400 + VALIDATION_ERROR - unknown", async () => {
                const res = await req(app).get("/quests?difficulty=unknown");
        
                assert.equal(res.status, 400);
                assert.equal(res.body.error.code, ErrorModule.errCodesText.validErrorText);
            });
        });

        describe("completed", () => {
            test("200 - valid false", async () => {
                await questRepository.updateQuest(2, {completed: true});
                await questRepository.updateQuest(5, {completed: true});
                await questRepository.updateQuest(6, {completed: true});

                const res = await req(app).get("/quests?completed=false");

                assert.equal(res.status, 200);
                assert.ok(res.body.every((val) => val.completed === false));
                
            });

            test("400 + VALIDATION_ERRORR - unknown", async () => {
                const res = await req(app).get("/quests?completed=unknown");

                assert.equal(res.status, 400);
                assert.equal(res.body.error.code, ErrorModule.errCodesText.validErrorText);
            });
        });

        describe("mixed", () => {
            test("200 - difficluty=hard&completed=true", async () => {
                await questRepository.updateQuest(1, {difficulty: "medium", completed: true});
                await questRepository.updateQuest(4, {completed: true, difficulty: "hard"});
                
                const res = await req(app).get("/quests?difficulty=medium&completed=true");
                
                assert.equal(res.status, 200);
                assert.ok(res.body.every((val) => val.completed === true && val.difficulty === "medium"));

            });

            test("400 - completed=true&completed=false", async () => {
                const res = await req(app).get("/quests?completed=true&completed=false");

                assert.equal(res.status, 400);
                assert.equal(res.body.error.code, ErrorModule.errCodesText.validErrorText);
                assert.ok(Array.isArray(res.body.error.details.completed));
            });
        });
    });
});
