# Social API

An Express and PostgreSQL API for the Social Mobile app. It provides JWT authentication, posts, comments, likes, profile updates, and password-confirmed account deletion.

The mobile app README contains the full product walkthrough. This file covers running the API on its own.

## Setup

```bash
npm install
```

Create `.env`:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/social"
JWT_SECRET="replace-with-a-long-random-string"
```

Prepare the database:

```bash
npx prisma generate
npx prisma migrate dev
npx tsx seed/main.ts
```

Start the development server:

```bash
npm run dev
```

The API listens on `http://localhost:8810`.

To reset the database and reseed it:

```bash
npm run fresh
```

The demo accounts are `alice` and `bob`, both with the password `password`.

## Structure

```text
index.ts                 Express app setup
routes/users.ts          Authentication and account routes
routes/posts.ts          Post, comment, and like routes
middleware/auth.ts       JWT verification
lib/prisma.ts            Prisma client and PostgreSQL adapter
prisma/schema.prisma     User, Post, Comment, and Like models
seed/main.ts             Demo data
```

## Routes

Routes marked **Auth** require `Authorization: Bearer <token>`.

| Method | Route | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/users` | Register | |
| `POST` | `/login` | Log in | |
| `GET` | `/verify` | Get the current user | Yes |
| `PATCH` | `/users/:id` | Update profile or password | Yes |
| `DELETE` | `/users/:id` | Delete the account | Yes |
| `GET` | `/posts` | Get the feed | |
| `GET` | `/posts/profile` | Get your posts | Yes |
| `GET` | `/posts/:id` | Get one post | |
| `POST` | `/posts` | Create a post | Yes |
| `PATCH` | `/posts/:id` | Edit your post | Yes |
| `DELETE` | `/posts/:id` | Delete your post | Yes |
| `POST` | `/posts/:id/likes` | Toggle a like | Yes |
| `POST` | `/posts/:id/comments` | Add a comment | Yes |
| `PATCH` | `/comments/:id` | Edit your comment | Yes |
| `DELETE` | `/comments/:id` | Delete your comment | Yes |

## Important behavior

- Passwords are hashed with bcrypt before storage.
- JWTs contain the user ID and are verified by `middleware/auth.ts`.
- The authenticated user ID is used for protected writes.
- Profile updates validate required fields and username uniqueness.
- Account deletion requires the current password.
- Account deletion removes the user's posts, comments, and likes in one transaction.

## Notes

- CORS is open for local development.
- JWTs currently have no expiration.
- The project has no automated test suite yet.
