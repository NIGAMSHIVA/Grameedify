# Restaurant QR Ordering (Local-First)

## Prereqs
- Node.js 18+
- Docker (optional but recommended for MongoDB)

## 1) Start MongoDB
docker compose up -d

## 2) Server setup
cd server
cp .env.example .env
npm install
npm run seed
npm run dev

Server runs on: http://localhost:3000

## 3) Client setup
cd ../client
npm install
npm run dev -- --host

Client runs on: http://localhost:5173

## Manager Dashboard
Open:
http://localhost:5173/manager/login
PIN from server .env (default 1234)

## Table URLs (for QR)
Example (Table 2):
http://<YOUR-LAN-IP>:5173/t/2

(Use any free QR generator and paste the above URL.)