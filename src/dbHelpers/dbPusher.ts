import "dotenv/config";
import { Pool } from "pg";
import { dbTableQuestAndCategoriesInit } from "../dbHelpers/dbInit.pool.js";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

await dbTableQuestAndCategoriesInit(pool);

const result = await pool.query("SELECT to_regclass('public.quests') IS NOT NULL AS exists;");

console.log(result.rows);
