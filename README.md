# AmazeCart — Separated React Frontend & Express/MongoDB Backend

Cleanly separated full-stack MERN e-commerce storefront with **20 categories**, **71 products with brand filters & autocomplete search**, **Email / Password / Mobile & Email OTP authentication**, cart item selection, and multi-mode checkout.

## Separated Project Structure
- **`frontend/`** — Standalone **React 18** app (`Vite`, `React Router v6`, `Lucide Icons`) running on `http://localhost:5173`
- **`backend/`** — Standalone **Node.js + Express + MongoDB** REST API running on `http://localhost:5000` (with built-in CORS & in-memory demo store fallback when `MONGO_URI` is unset)

---

## Run Separately in 2 Terminals (Local Development)

### Terminal 1 — Start Backend REST API (`http://localhost:5000`)
```powershell
cd "c:\Users\Sumit\Downloads\meern file class\amazecart-mern\backend"
npm install   # (already installed)
npm start
```

### Terminal 2 — Start React Frontend (`http://localhost:5173`)
```powershell
cd "c:\Users\Sumit\Downloads\meern file class\amazecart-mern\frontend"
npm install   # (already installed)
npm run dev
```

Open **`http://localhost:5173`** in your browser. Vite proxies `/api/*` directly to **`http://localhost:5000`**, or you can set `VITE_API_URL` inside `frontend/.env`.

---

## Deploy Frontend & Backend Separately on Vercel

1. **Deploy Backend (`backend/vercel.json`):**
   ```powershell
   cd backend
   vercel --prod
   ```
   Set env vars in Backend Vercel project: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed React URL), plus any SMS gateway key (`TWOFACTOR_API_KEY`, `TWILIO_*`, `FAST2SMS_API_KEY`, or `SMS_WEBHOOK_URL`).

2. **Deploy React Frontend (`frontend/vercel.json`):**
   ```powershell
   cd frontend
   vercel --prod
   ```
   Set env var in Frontend Vercel project: `VITE_API_URL=https://<your-backend-vercel-url>/api`.
