import express from "express";
import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { auth } from "../middleware/auth.js";
import { Prisma } from "../generated/prisma/client.js";

export const router = express.Router();

const publicUserSelect = {
  id: true,
  name: true,
  username: true,
  bio: true,
  created: true,
};

// Delete account
router.delete("/users/:id", auth, async (req, res) => {
  const userId = Number(req.params.id);
  const authenticatedUserId = res.locals.user.id;
  const password = req.body?.password;

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ msg: "Invalid userId." });
  }

  if (userId !== authenticatedUserId) {
    return res.status(403).json({
      msg: "You can only delete your own account.",
    });
  }

  if (typeof password !== "string" || password.length === 0) {
    return res.status(400).json({ msg: "Password is required." });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, password: true },
  });

  if (!user) {
    return res.status(404).json({ msg: "User not found." });
  }

  if (!(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ msg: "Incorrect password." });
  }

  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const posts = await tx.post.findMany({
      where: { userId },
      select: { id: true },
    });

    const postIds = posts.map((post) => post.id);

    await tx.comment.deleteMany({
      where: {
        OR: [{ userId }, { postId: { in: postIds } }],
      },
    });

    await tx.like.deleteMany({
      where: {
        OR: [{ userId }, { postId: { in: postIds } }],
      },
    });

    if (postIds.length > 0) {
      await tx.post.deleteMany({
        where: { id: { in: postIds } },
      });
    }

    await tx.user.delete({ where: { id: userId } });
  });

  return res.json({ msg: "Account deleted." });
});

// Update user info
router.patch("/users/:id", auth, async (req, res) => {
  const userId = Number(req.params.id);
  const authenticatedUserId = res.locals.user.id;

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ msg: "Invalid userId." });
  }

  if (userId !== authenticatedUserId) {
    return res.status(403).json({
      msg: "You can only update your own profile.",
    });
  }

  const { name, username, bio, password, currentPassword } = req.body ?? {};

  const data: {
    name?: string;
    username?: string;
    bio?: string | null;
    password?: string;
  } = {};

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({ msg: "Name cannot be empty." });
    }

    data.name = name.trim();
  }

  if (username !== undefined) {
    if (typeof username !== "string" || username.trim().length === 0) {
      return res.status(400).json({ msg: "Username cannot be empty." });
    }

    data.username = username.trim();
  }

  if (bio !== undefined) {
    if (bio !== null && typeof bio !== "string") {
      return res.status(400).json({
        msg: "Bio must be a string or null.",
      });
    }

    data.bio = typeof bio === "string" ? bio.trim() : null;
  }

  if (password !== undefined) {
    if (typeof password !== "string" || password.trim().length === 0) {
      return res.status(400).json({
        msg: "New password cannot be empty.",
      });
    }
  }

  if (Object.keys(data).length === 0 && password === undefined) {
    return res.status(400).json({
      msg: "No profile fields were provided.",
    });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return res.status(404).json({ msg: "User not found." });
  }

  // Verify old password before changing password
  if (password !== undefined) {
    if (typeof currentPassword !== "string" || currentPassword.length === 0) {
      return res.status(400).json({
        msg: "Current password is required.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        msg: "Your current password is incorrect.",
      });
    }

    data.password = await bcrypt.hash(password, 10);
  }

  if (data.username && data.username !== user.username) {
    const usernameExists = await prisma.user.findUnique({
      where: { username: data.username },
    });

    if (usernameExists) {
      return res.status(409).json({
        msg: "Username already taken.",
      });
    }
  }

  try {
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data,
      select: publicUserSelect,
    });

    return res.json(updatedUser);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        msg: "Username is already taken.",
      });
    }

    throw error;
  }
});

// Verify authentication
router.get("/verify", auth, async (req, res) => {
  const userId = res.locals.user.id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });

  return res.json(user);
});

// Login
router.post("/login", async (req, res) => {
  const username = req.body?.username;
  const password = req.body?.password;

  if (!username || !password) {
    return res.status(400).json({
      msg: "Username and password are required.",
    });
  }

  const user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user) {
    return res.status(401).json({
      msg: "Invalid username or password.",
    });
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    return res.status(401).json({
      msg: "Invalid username or password.",
    });
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET as string);

  const { password: _password, ...publicUser } = user;

  return res.json({ user: publicUser, token });
});

// Register
router.post("/users", async (req, res) => {
  try {
    const name = req.body?.name;
    const username = req.body?.username;
    const bio = req.body?.bio;
    const password = req.body?.password;

    if (!name || !username || !password) {
      return res.status(400).json({
        msg: "Name, username and password are required.",
      });
    }

    const user = await prisma.user.create({
      data: {
        name,
        username,
        ...(typeof bio === "string" ? { bio: bio.trim() } : {}),
        password: await bcrypt.hash(password, 10),
      },
      select: publicUserSelect,
    });

    return res.status(201).json(user);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        msg: "Username already exists!",
      });
    }

    throw error;
  }
});
