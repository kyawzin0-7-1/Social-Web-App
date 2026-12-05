import express from "express";
import { router as postRouter } from "./routes/posts.js";
import { router as userRouter } from "./routes/users.js";
import cors from "cors";
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded());
app.use(postRouter);
app.use(userRouter);
app.get("/", (req, res) => {
    res.json({ msg: "Social API running..." });
});
app.get("/info", (req, res) => {
    res.json({
        msg: "Social API running with Express, PostgreSQL and Prisma...",
    });
});
app.listen(8810, () => {
    console.log("Social API running on 8810...");
});
//# sourceMappingURL=index.js.map