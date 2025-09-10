import express from "express";
import posts from "./routes/posts.js";

const app = express();
app.use(express.json());
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/cache/posts", posts);

const port = +(process.env.PORT || 3001);
app.listen(port, () => console.log(`cache service on ${port}`));
