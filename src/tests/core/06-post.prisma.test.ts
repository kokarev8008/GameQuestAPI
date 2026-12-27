import test, { after, beforeEach, describe } from "node:test";
import req from "supertest";
import app from "../../app.js";
import { strict as assert } from "node:assert";
import { prisma } from "../../db/db.prisma.js";
import { truncateCategoryTable } from "../../dbHelpers/dbInit.prisma.js";

after(async () => await prisma.$disconnect());

describe("POST query to prisma", () => {
    beforeEach(async () => { 
        await truncateCategoryTable();
    });

    test("POST 201 - create category", async () => {    
        const res = await req(app).post("/quest-categories").send({name: "Main Story"});

        assert.equal(res.status, 201);
        assert.equal(res.body.id, 1);
        assert.equal(res.body.name, "Main Story");
        assert.ok(res.body.createdAt);
    });
});