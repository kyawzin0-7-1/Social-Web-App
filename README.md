# Social Web App

A full-stack social media application where users can create posts, interact with other users, and manage their profiles.

## Live Demo

- **Backend API:** https://social-web-app-qdws.vercel.app/
- **Frontend:** Add your frontend deployment URL here.

## Features

- User registration and login
- JWT-based authentication
- Create, read, and delete posts
- Like and unlike posts
- Comment on posts
- View user profiles
- Edit profile information
- Change password with current password confirmation
- Delete account with password confirmation
- Protected API routes

## Tech Stack

### Frontend
- React
- Vite
- Material UI (MUI)
- React Query
- React Router
- JavaScript

### Backend
- Node.js
- Express.js
- Prisma ORM
- PostgreSQL
- JSON Web Token (JWT)
- bcrypt

## Project Structure

```text
Social-Web-App/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── libs/
│   └── ...
│
├── social-api/
│   ├── src/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── ...
│   │
│   ├── prisma/
│   ├── package.json
│   └── ...
│
├── package.json
└── README.md
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/kyawzin0-7-1/Social-Web-App.git

cd Social-Web-App
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure frontend environment variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:8810
```

### 4. Install backend dependencies

```bash
cd social-api
npm install
```

### 5. Configure backend environment variables

Create a `.env` file inside `social-api`:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_jwt_secret"
```

### 6. Run database migrations

```bash
npx prisma migrate deploy
```

Generate the Prisma Client if your project requires it:

```bash
npx prisma generate
```

### 7. Start the backend

```bash
npm run dev
```

### 8. Start the frontend

Open another terminal, navigate to the frontend directory, and run:

```bash
npm run dev
```

## Authentication

This application uses JSON Web Tokens (JWT) for user authentication.

After logging in, the authentication token is stored in the browser's local storage and sent to protected API endpoints through the `Authorization` header.

```http
Authorization: Bearer <token>
```

## Database

PostgreSQL is used as the database, and Prisma ORM handles database queries and relationships.

## Deployment

- Frontend: Vercel
- Backend: Vercel
- Database: PostgreSQL

## Author

**Kyaw Zin Myint**

GitHub: https://github.com/kyawzin0-7-1
