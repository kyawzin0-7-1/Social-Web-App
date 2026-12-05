import express from "express";
import { prisma } from "../lib/prisma.js";
import { auth } from "../middleware/auth.js";
export const router = express.Router();
// Like/unlike feature
router.post("/posts/:id/likes", auth, async (req, res) => {
    const postId = Number(req.params.id);
    const userId = res.locals.user.id;
    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ msg: "Invalid postId" });
    }
    const post = await prisma.post.findUnique({
        where: { id: postId },
        select: { id: true },
    });
    if (!post) {
        return res.status(404).json({ msg: "Post not found." });
    }
    const result = await prisma.$transaction(async (tx) => {
        const like = await tx.like.findUnique({
            where: { postId_userId: { postId, userId } },
        });
        if (like) {
            await tx.like.delete({ where: { id: like.id } });
        }
        else {
            await tx.like.create({
                data: {
                    postId,
                    userId,
                },
            });
        }
        const likeCount = await tx.like.count({ where: { postId } });
        return { liked: !like, likeCount };
    });
    return res.json(result);
});
// Delete comment
router.delete("/comments/:id", auth, async (req, res) => {
    const commentId = Number(req.params?.id);
    const userId = res.locals.user.id;
    if (!Number.isInteger(commentId)) {
        return res.status(400).json({ msg: "Invalid commentId" });
    }
    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) {
        return res.status(404).json({ msg: "Page not found." });
    }
    if (comment.userId !== userId) {
        return res
            .status(403)
            .json({ msg: "Only the owner can delete this comment." });
    }
    await prisma.comment.delete({ where: { id: commentId } });
    return res.status(200).json({ msg: "Deleted comment." });
});
// Update comment
router.patch("/comments/:id", auth, async (req, res) => {
    const commentId = Number(req.params?.id);
    const userId = res.locals.user.id;
    const content = req.body.content;
    if (!Number.isInteger(commentId)) {
        return res.status(400).json({ msg: "Invalid commentId" });
    }
    if (!content.trim()) {
        return res.status(400).json({ msg: "Content is required" });
    }
    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (comment?.userId !== userId) {
        return res
            .status(403)
            .json({ msg: "Only the owner can edit this comment." });
    }
    const updatedComment = await prisma.comment.update({
        where: { id: commentId },
        data: { content },
    });
    return res.json(updatedComment);
});
// Create comment
router.post("/posts/:id/comments", auth, async (req, res) => {
    const postId = Number(req.params.id);
    const userId = res.locals.user.id;
    const content = req.body?.content;
    if (!Number.isInteger(postId)) {
        return res.status(400).json({ msg: "Invalid postId." });
    }
    if (!content.trim()) {
        return res.status(400).json({ msg: "Content is required." });
    }
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
        return res.status(404).json({ msg: "Post not found." });
    }
    const comment = await prisma.comment.create({
        data: {
            content,
            postId,
            userId,
        },
    });
    return res.status(201).json(comment);
});
// Delete Post
router.delete("/posts/:id", auth, async (req, res) => {
    const postId = Number(req.params.id);
    const userId = res.locals.user.id;
    if (!Number.isInteger(postId)) {
        return res.status(400).json({ msg: "Invalid postId" });
    }
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
        return res.status(404).json({ msg: "Page not found." });
    }
    if (post.userId !== userId) {
        return res.status(403).json({ msg: "Only the owner can delete!" });
    }
    await prisma.$transaction([
        prisma.comment.deleteMany({ where: { postId } }),
        prisma.like.deleteMany({ where: { postId } }),
        prisma.post.delete({ where: { id: postId } }),
    ]);
    return res.status(200).json({ msg: "Post Deleted..." });
});
// Update post
router.patch("/posts/:id", auth, async (req, res) => {
    const postId = Number(req.params.id);
    const userId = res.locals.user.id;
    const content = req.body?.content;
    if (!Number.isInteger(postId)) {
        return res.status(400).json({ msg: "Invalid PostId" });
    }
    if (!content) {
        return res.status(400).json({ msg: "Content is required." });
    }
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (post?.userId !== userId) {
        return res
            .status(403)
            .json({ msg: "Only the owner can update this post." });
    }
    const updatedPost = await prisma.post.update({
        where: { id: postId },
        data: { content },
        include: {
            user: true,
            likes: { include: { user: true } },
            comments: {
                orderBy: { id: "desc" },
                include: {
                    user: true,
                },
            },
        },
    });
    return res.json(updatedPost);
});
// Create post
router.post("/posts", auth, async (req, res) => {
    const userId = res.locals.user.id;
    const content = req.body?.content;
    if (!content) {
        return res.status(400).json({ msg: "Content is required." });
    }
    const post = await prisma.post.create({
        data: {
            content,
            userId,
        },
    });
    return res.status(201).json(post);
});
// To show own post on profile
router.get("/posts/profile", auth, async (req, res) => {
    const userId = res.locals.user.id;
    const posts = await prisma.post.findMany({
        where: { userId },
        include: {
            user: true,
            likes: {
                include: {
                    user: true,
                },
            },
            comments: {
                orderBy: { id: "desc" },
                include: {
                    user: true,
                },
            },
        },
    });
    if (!posts) {
        return res.status(404).json({ msg: "Not post found" });
    }
    return res.json(posts);
});
// Post detail
router.get("/posts/:id", async (req, res) => {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId)) {
        return res.json({ msg: "invalid postId" });
    }
    const post = await prisma.post.findUnique({
        where: { id: postId },
        include: {
            user: true,
            likes: {
                include: {
                    user: true,
                },
            },
            comments: {
                orderBy: { id: "desc" },
                include: {
                    user: true,
                },
            },
        },
    });
    return res.json(post);
});
// Get all posts
router.get("/posts", async (req, res) => {
    const posts = await prisma.post.findMany({
        orderBy: { id: "desc" },
        include: {
            user: true,
            likes: {
                include: {
                    user: true,
                },
            },
            comments: {
                orderBy: { id: "desc" },
                include: {
                    user: true,
                },
            },
        },
    });
    return res.json(posts);
});
//# sourceMappingURL=posts.js.map