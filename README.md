# 🎬 Movie Recommendation System

ระบบแนะนำภาพยนตร์ด้วย User-based Collaborative Filtering

## Tech Stack

### Frontend
- React.js + TypeScript + Vite
- TailwindCSS + DaisyUI
- Zustand (State Management)
- React Hook Form + Zod (Validation)
- React Router DOM
- Axios

### Backend
- Express.js + TypeScript
- Prisma ORM
- MySQL
- Argon2 (Password Hashing)
- JWT Authentication

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MySQL Server

### 1. Setup Database

```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE movie_recommendation;
exit;
```

### 2. Setup Backend

```bash
cd backend

# Copy environment file and update DATABASE_URL
cp .env.example .env
# Edit .env with your MySQL credentials

# Install dependencies
npm install

# Generate Prisma client & push schema
npx prisma generate
npx prisma db push

# Seed sample data
npm run db:seed

# Start backend server
npm run dev
```

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies (already done)
npm install

# Start development server
npm run dev
```

### 4. Open Browser

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## 📋 Sample Accounts

After seeding, you can login with:
- Email: `alice@example.com`, Password: `password123`
- Email: `bob@example.com`, Password: `password123`

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/movies` | Get all movies |
| POST | `/api/ratings` | Add/Update rating |
| GET | `/api/recommend/similarity` | Get similarity matrix |
| GET | `/api/recommend/predictions` | Get all predictions |
| GET | `/api/recommend/:userId` | Get recommendations |

## 🧮 Algorithm

Uses **Euclidean Distance** for similarity calculation:

```
d(u,v) = √Σ(r_u,i - r_v,i)²
similarity = 1 / (1 + distance)
```

Predictions use **Weighted Average**:

```
predicted = Σ(similarity × rating) / Σ(similarity)
```
