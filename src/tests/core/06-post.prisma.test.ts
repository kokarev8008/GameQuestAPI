import test, { after, beforeEach, describe } from "node:test";
import req from "supertest";
import app from "../../app.js";
import { strict as assert } from "node:assert";
import { prisma } from "../../db/db.prisma.js";
import { truncateCategoryTable } from "../../dbHelpers/dbInit.prisma.js";
import { ErrorModule } from "../../err/ErrorModule.js";
import categoryRepository from "../../repositories/categoryRepository.js";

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

    test("POST 201 - is trimed category name", async () => {
        const res = await req(app).post("/quest-categories").send({name: "                 Main Story                                                         "});

        assert.equal(res.status, 201);
        assert.equal(res.body.id, 1);
        assert.equal(res.body.name, "Main Story");
        assert.ok(res.body.createdAt); 
    });

    test("POST 400 - non valid name", async () => {
        const res = await req(app).post("/quest-categories").send({name: 2});
        
        assert.equal(res.status, 400);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.validErrorText);
        assert.ok(res.body.error.details.name);
    });

    test("POST 400 - body is empty", async () => {
        const res = await req(app).post("/quest-categories").send({});

        assert.equal(res.status, 400);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.validErrorText);
        assert.ok(res.body.error.details.name);
    });

    test("POST 400 - name length > 80", async () => {
        const res = await req(app).post("/quest-categories").send({name: "jeijgejlfkjdl'fkjgdlk'fjgld;kfjgldkfjglkdjfglkjdfglkjdfglkjdfglkjdflgkjdflkgdlkfjg"});
        
        assert.equal(res.status, 400);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.validErrorText);
        assert.equal(res.body.error.details.field, "name");
        assert.ok(res.body.error.details.data.length > 80);
        assert.equal(res.body.error.details.max, 80);
    });

    test("POST 400 - name length < 1", async () => {
        const res = await req(app).post("/quest-categories").send({name: ""});
        
        assert.equal(res.status, 400);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.validErrorText);
        assert.equal(res.body.error.details.field, "name");
        assert.ok(res.body.error.details.data.length < 1);
        assert.equal(res.body.error.details.min, 1);
    });

    test("POST 409 - trying to create already exists category-name", async () => {
        await categoryRepository.createCategory("Main Quest");
        const res = await req(app).post("/quest-categories").send({name: "Main Quest"});
        
        assert.equal(res.status, 409);
        assert.equal(res.body.error.code, ErrorModule.errCodesText.categoryAlreadyExistsText);
        assert.equal(res.body.error.details.name, "Main Quest");
    });
});