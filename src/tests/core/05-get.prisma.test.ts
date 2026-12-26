import test, { after, beforeEach, describe } from "node:test";
import req from "supertest";
import app from "../../app.js";
import { strict as assert } from "node:assert";
import { prisma } from "../../db/db.prisma.js";
import { resetCategoryTable } from "../../dbHelpers/dbInit.prisma.js";

after(async () => await prisma.$disconnect());

describe("prisma", () => {
    beforeEach(async () => resetCategoryTable());

    test("GET 200 - findAll", async () => {
        const res = await req(app).get("/quest-categories");
        
        assert.ok(Array.isArray(res.body));
    });

    test("POST 201 - create category", async () => {    
        const res = await req(app).post("/quest-categories").send({name: "Main Story"});

        assert.equal(res.status, 201);
        assert.equal(res.body.id, 1);
    });
});