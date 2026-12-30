import pool from "../db/pool.js";
import type { PoolTest } from "../db/pool.ts";
import type { QueryFilter } from "../controllers/QueryFilter.ts";
import type { QueryResult } from "pg";
import type { Quest } from "../generated/prisma/client.js";

interface QuestStats {
    total: number,
    completed: boolean,
    active: number,
    totalRewardXp: number,
    averageRewardXp: number,
    byDifficulty: {
        easy: number,
        medium: number,
        hard: number
    },
}

export type QuestLegacy = (Omit<Quest & { id: number }, "questId" | "categoryId">);

export class QuestRepository {
    constructor(private pool: PoolTest) {}

    async getAllQuests(filter?: QueryFilter) {
        try {
            if (this.pool.test != undefined) throw new Error("for_Test_Error");

            let result: QueryResult<QuestLegacy> | undefined;
            
            if (filter !== undefined && Object.values(filter).some((val) => val !== undefined)) {
                let query = "SELECT id, title, difficulty, reward_xp, description, completed, created_at FROM quests ";
                const values = [];

                let index = 1;

                for (const key in filter) {
                    if (!Object.hasOwn(filter, key)) continue;
                    
                    const element = filter[key as keyof QueryFilter];

                    if (element !== undefined) {
                        if (query.includes("WHERE")) {
                            query += ` AND ${key} = $${++index}`;
                        } else {
                            query += `WHERE ${key} = $1`;
                        }

                        values.push(element);
                    }
                }
                
                result = await this.pool.query<QuestLegacy>(query + " ORDER BY id ASC", values);
            } else {
                result = await this.pool.query<QuestLegacy>("SELECT id, title, difficulty, reward_xp, description, completed, created_at FROM quests ORDER BY id ASC");
            }
            
            if (result === undefined) return null;
            
            return this._fromSnakeCaseToCamelCase(result.rows) as QuestLegacy[];
            
        } catch (error) {
            console.error(error);
            return null;
        }
    }

    async getQuestById(id: number) {
        try {
            const result = await this.pool.query<QuestLegacy>("SELECT id, title, difficulty, reward_xp, description, completed, created_at FROM quests WHERE id = $1", [id]);

            if (result === undefined) return null;
            if (result.rowCount === 0 || result.rows[0] === undefined) return undefined;
            
            const camelCaseResult = this._fromSnakeCaseToCamelCase<QuestLegacy>(result.rows[0]);
            
            return camelCaseResult as QuestLegacy;
        } catch (error) {
            return null;
        }
    }

    async getStats() {
        const query = "SELECT COUNT(*)::integer AS total, COUNT(completed) " + 
        "FILTER(WHERE completed = true)::integer AS completed, COUNT(completed) " + 
        "FILTER(WHERE completed = false)::integer AS active, COALESCE(SUM(reward_xp), 0)::integer AS total_reward_xp, " + 
        "COALESCE(round(AVG(reward_xp), 2)::REAL, 0) AS average_reward_xp, jsonb_build_object('easy', COUNT(*) FILTER(WHERE difficulty = 'easy'), " + 
        "'medium', COUNT(*) FILTER(WHERE difficulty = 'medium'), 'hard', COUNT(*) " +
        "FILTER(WHERE difficulty = 'hard')) AS by_difficulty FROM quests";

        try {
            if (this.pool.test !== undefined) throw new Error("for_Test_Error");

            const result = await this.pool.query<QuestStats>(query);

            if (result.rows[0] === undefined) return null;
            
            return this._fromSnakeCaseToCamelCase<QuestStats>(result.rows[0]) as QuestStats;
        } catch (error) {
            return null;            
        }
    }

    //TODO - для удобства абстрагировать в отдельный интерфейс
    async createQuest(title: string, difficulty: string, rewardXp: number, description = "") {
        const query = "INSERT INTO quests (title, difficulty, reward_xp, description)" + 
                        "VALUES ($1, $2, $3, $4) RETURNING id, title, difficulty, reward_xp, description, completed, created_at";

        try {
            const result = await this.pool.query<QuestLegacy>(query, [title, difficulty, rewardXp, description]);
    
            const camelCaseResult = this._fromSnakeCaseToCamelCase(result.rows[0] as QuestLegacy);
    
            return camelCaseResult as QuestLegacy;
        } catch (error) {
            return null;
        }
    }

    async updateQuest(id: number, data: QuestLegacy) { 
        const whiteList = ["title", "description", "rewardXp", "difficulty", "completed"];

        const unknownFieldArr = [];

        const safeKeysArr = Object.keys(data)
            .map((key) => key === "rewardXp" ? "reward_xp" : key)
            .filter((key) => {
                if (whiteList.includes(key) || key === "reward_xp") return true;
                else {
                    unknownFieldArr.push(key);
                    return false;
                };
            });
        
        if (unknownFieldArr.length > 0) return null;

        const sqlKeysArr = safeKeysArr.map((key, index) => `${key} = $${index + 2}`).join(", ");

        const query = `UPDATE quests SET ${sqlKeysArr} WHERE id = $1 RETURNING id, title, difficulty, reward_xp, description, completed, created_at`;

        const values = [];

        for (const key in data) {
            if (!whiteList.includes(key)) continue;
            
            const element = data[key as keyof QuestLegacy];

            values.push(element);
        }
        
        const result = await this.pool.query<QuestLegacy>(query, [id, ...values]);

        if (result.rowCount === 0) return undefined;

        const camelCaseResult = this._fromSnakeCaseToCamelCase(result.rows[0] as QuestLegacy);

        return camelCaseResult as QuestLegacy;
    }

    async deleteQuest(id: number) {
        try {
            const query = "DELETE FROM quests WHERE id = $1"
            
            if (this.pool.test !== undefined) throw new Error("test_error");

            const result = await this.pool.query<QuestLegacy>(query, [id]);
            
            if (result.rowCount === 0) return undefined;
            
            return result.rows; 
        } catch (error) {
            return null;
        }
    }

    private _fromSnakeCaseToCamelCase<T extends {}>(obj: T | T[]) {
        if (Array.isArray(obj)) {
            return obj.map((element) =>
                Object.fromEntries<T>(Object.entries<T>(element).map(([key, value]) => 
                    [key.split("_")
                        .map((char, index) => index != 0 ? char.replace(char[0] as string, (char[0] as string).toUpperCase()) : char)
                        .join(""), 
                    value])) as T
                );
        }
        
        return Object.fromEntries<T>(Object.entries<T>(obj).map(([key, element]) => 
                    [key.split("_")
                        .map((val, index) => index != 0 ? val.replace(val[0] as string, (val[0] as string).toUpperCase()) : val)
                        .join(""), 
                    element])) as T;
    }
}

export default new QuestRepository(pool);