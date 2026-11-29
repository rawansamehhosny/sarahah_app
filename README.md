# 💬 Sarahah App — Anonymous Messaging API

A RESTful backend for an anonymous messaging platform (Sarahah-style), built with **Node.js, Express 5, MongoDB and Redis**, with a focus on authentication, security and non-blocking background jobs.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white)
![BullMQ](https://img.shields.io/badge/BullMQ-Queues-E0234E?style=flat-square)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)

🚀 **Live API:** [sarahah-api.onrender.com](https://sarahah-api.onrender.com) · 📖 **Interactive docs (Swagger):** [sarahah-api.onrender.com/docs](https://sarahah-api.onrender.com/docs)

> Hosted on Render's free plan — the first request after a period of inactivity can take ~1 minute while the server wakes up.

---

## ✨ Features

- 🔐 **Authentication** — JWT access & refresh tokens, with separate secrets for **user** and **admin** roles
- 🌐 **Google OAuth 2.0** sign-in
- 🔑 **Password hashing** with bcrypt and **encryption of sensitive data** using Node's `crypto`
- 📨 **Anonymous messages** between users
- 🖼️ **Avatar uploads** with Multer
- ✅ **Request validation** with Joi
- 🛡️ **Security** — Helmet, CORS whitelist, and **Redis-backed rate limiting**
- ⚡ **Background email jobs** — emails are pushed to a **BullMQ** queue and sent by a separate worker process, so API requests never wait on SMTP
- 🧯 **Centralized error handling** and a 404 fallback route

## 🏗️ Architecture

```
Client ──► Express API ──► MongoDB (Mongoose)
              │
              ├──► Redis  (rate limiting · caching)
              │
              └──► BullMQ queue ──► email.worker.js ──► SMTP (Nodemailer)
```

## 📁 Project Structure

```
src/
├── config/        # env, CORS, Redis, rate limiter
├── DB/            # MongoDB connection & models
├── modules/       # Auth · User · Message (routes + services)
├── middelwares/   # auth, validation, global error handler
├── validators/    # Joi schemas
├── services/      # Redis & shared services
├── Queues/        # BullMQ queue definitions
├── Utils/         # crypto, helpers
├── main.js        # API entry point
└── email.worker.js# background email worker
```

## 🔌 API Overview

| Base route | Responsibility |
|---|---|
| `/api/auth` | Sign up, login, Google OAuth, token refresh |
| `/api/users` | Profile & avatar management |
| `/api/messages` | Sending and reading anonymous messages |

## 🚀 Getting Started

```bash
git clone https://github.com/rawansamehhosny/sarahah_app.git
cd sarahah_app
npm install
cp .env.example .env   # fill in MongoDB, Redis, JWT, Google & SMTP values
```

```bash
npm run dev      # start the API (watch mode)
npm run worker   # start the email worker in a second terminal
```

> Requirements: Node.js 20+, MongoDB (replica set), Redis.

## ☁️ Deployment

Deployed on **Render** with the included [`render.yaml`](render.yaml) Blueprint (free web service + free Key Value for Redis) and **MongoDB Atlas**.
Because Render's free plan blocks SMTP and has no background workers, the app supports:
- `BREVO_API_KEY` / `EMAIL_FROM` — send email over Brevo's HTTP API instead of SMTP
- `RUN_WORKER_IN_PROCESS=true` — run the BullMQ email worker inside the API process

---

👩‍💻 Built by [Rawan Sameh](https://github.com/rawansamehhosny) · [LinkedIn](https://www.linkedin.com/in/rawan-sameh-hosny/)
