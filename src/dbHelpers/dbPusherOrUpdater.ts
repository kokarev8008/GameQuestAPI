import "dotenv/config";
import { Pool } from "pg";
import { dbTableQuestAndCategoriesInit } from "./dbInit.pool.js";
import { addCategoryForeignKeyIfNotEsists } from "./dbUpdater.js";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

await dbTableQuestAndCategoriesInit(pool); 
await addCategoryForeignKeyIfNotEsists(pool);

const resultQuestTable = await pool.query("SELECT to_regclass('public.quests') IS NOT NULL AS exists;");
const resultCategoriesTable = await pool.query("SELECT to_regclass('public.categories') IS NOT NULL AS exists;");

console.log(`Is exists table quest? - ${resultQuestTable.rows[0].exists}`);
console.log(`Is exists table categories? - ${resultCategoriesTable.rows[0].exists}`);
