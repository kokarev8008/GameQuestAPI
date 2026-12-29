import type { Pool } from "pg";

export async function addCategoryForeignKeyIfNotEsists(pool: Pool) {
    await pool.query("ALTER TABLE quests ADD COLUMN IF NOT EXISTS category_id INTEGER;");
    await pool.query("DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_quests_categories' AND conrelid = 'orders'::regclass)" + 
        " THEN ALTER TABLE quests ADD CONSTRAINT fk_quests_categories FOREIGN KEY (category_id)" +
         " REFERENCES categories(id) ON DELETE SET NULL ON UPDATE CASCADE; END IF; END $$");
}