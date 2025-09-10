import { Router } from "express";
import { redis } from "../redisClient";
import { pool } from "../mysql";

const router = Router();

router.get("/", async (_req, res) => {
  const key = "posts:all";
  const cached = await redis.get(key);
  if (cached) return res.type("json").send(cached);

  const [rows] = await pool.query(`
    SELECT p.id, p.title, p.content, p.created_at, u.id as user_id, u.name as user_name
    FROM posts p JOIN users u ON p.user_id = u.id
    ORDER BY p.id DESC
  `);
  await redis.setex(key, 60, JSON.stringify(rows));
  res.json(rows);
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const key = `posts:${id}`;
  const cached = await redis.get(key);
  if (cached) return res.type("json").send(cached);

  const [rows] = await pool.query(
    `SELECT p.id, p.title, p.content, p.created_at, u.id as user_id, u.name as user_name
     FROM posts p JOIN users u ON p.user_id = u.id
     WHERE p.id = ? LIMIT 1`, [id]
  );
  const list = rows as any[];
  if (!list.length) return res.status(404).json({ message: "Not found" });

  await redis.setex(key, 60, JSON.stringify(list[0]));
  res.json(list[0]);
});

export default router;
