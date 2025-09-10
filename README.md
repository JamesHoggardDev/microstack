# Microstack App

A microservice-based web application built with:

Backend API: Lumen (PHP)
 with JWT authentication

Cache Layer: Node.js + Redis for fast API responses

Database: MySQL 8

Frontend: React (Vite) consuming the API

Containerization: Docker + Docker Compose

CI/CD Ready: GitHub Actions / GitLab CI (pipeline configs optional)

Features

🔐 User Authentication

Register & login with JWT authentication

📝 Posts API

Create, list, and view posts

Posts cached in Redis via Node.js cache service

⚡ Redis Caching

Speeds up reads for /posts and /posts/{id}

🐳 Dockerized Stack

MySQL, Redis, Lumen API, Node.js cache, and React frontend run in containers

🧪 Testing Ready

PHPUnit for Lumen

Jest + Supertest for Node.js

Architecture
frontend (React, Vite)
   |
   v
lumen-api (PHP Lumen)  --->  mysql (DB)
   |
   v
node-cache (Node.js + Redis)
   |
   v
redis (Cache)

Getting Started

1. Clone the repo
git clone https://github.com/YOUR_USER/microstack.git
cd microstack

2. Configure environment

There are three .env files already scaffolded:

./.env (root, shared for Docker Compose)

./lumen-api/.env (Lumen API)

./node-cache/.env (Node.js cache)

Frontend uses frontend/.env with:

VITE_API_BASE=http://localhost:8000
VITE_CACHE_BASE=http://localhost:3001

3. Build & run

docker compose up --build -d

4. Run migrations

docker compose exec lumen-api php artisan migrate

API Endpoints
Authentication

POST /api/register → Register new user

POST /api/login → Login, returns JWT

Posts

GET /api/posts → List posts (cached in Redis)

GET /api/posts/{id} → Get single post (cached in Redis)

POST /api/posts → Create new post (requires JWT)

Development Commands

Stop containers:

docker compose down


Rebuild a single service:

docker compose build --no-cache lumen-api


Run Lumen artisan commands:

docker compose exec lumen-api php artisan list


Run Node cache in shell:

docker compose exec node-cache sh