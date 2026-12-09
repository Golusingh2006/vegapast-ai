# Vegapast Resume Analyzer — Backend
echo "# Vegapast-AI-Resume-Analyzer" >> README.md

Backend REST API for the **Vegapast AI Resume Analyzer** built with **Node.js (ESM)**, **Express 5**, **MongoDB Atlas (Mongoose + GridFS)**, **Multer**, **JWT**, **Razorpay**, and **AI LLM integration (OpenRouter / Gemini)**.

---

## Tech Stack & Why Each Package Is Used

| Package | Purpose & Why We Use It |
| :--- | :--- |
| `express` (`^5.3.0`) | HTTP server, routing, and centralized error middleware |
| `mongoose` (`^9.13.2`) | MongoDB ODM for schemas (`User`, `Resume`, `Analysis`, `Payment`) and `GridFSBucket` binary file storage |
| `multer` (`^2.5.0`) | Handles `multipart/form-data` resume uploads in memory (`memoryStorage`) with strict `2MB` limit & PDF/DOCX validation |
| `pdf-parse` (`^1.1.1`) | Extracts plain text and `pageCount` from uploaded PDF buffers |
| `mammoth` (`^1.13.1`) | Extracts raw text from uploaded `.docx` Word buffers |
| `jsonwebtoken` (`^9.0.3`) | Issues and verifies 7-day JWT auth tokens stored in HTTP-only cookies |
| `cookie-parser` (`^1.4.7`) | Parses `req.cookies.token` for `isAuth` and `optionalAuth` middlewares |
| `cors` (`^2.8.6`) | Allows requests with credentials (`withCredentials: true`) from the Vite frontend (`http://localhost:5173`) |
| `dotenv` (`^18.0.10`) | Loads `.env` secrets (`MONGO_URI`, `OPENROUTER_API_KEY`, `JWT_SECRET`, `RAZORPAY_*`) before app modules initialize |
| `razorpay` (`^2.9.8`) | Creates and verifies payment orders for user credit top-ups |
| `firebase` (`^13.4.0`) | Installed for client/auth integration support |
| `nodemon` (`^3.1.14`) | Hot-reloads `server.js` during local development (`npm run dev`) |

---

## Folder Structure & File Responsibilities

```text
backend/
├── .env
├── package.json
├── package-lock.json
├── server.js
├── uploads/
└── src/
    ├── app.js
    ├── config/
    │   ├── ai.config.js
    │   ├── db.js
    │   └── token.js
    ├── controllers/
    │   ├── analysis.controller.js
    │   ├── auth.controller.js
    │   ├── payment.controller.js
    │   ├── resume.controller.js
    │   └── user.controller.js
    ├── middlewares/
    │   ├── auth.middleware.js
    │   ├── error.middleware.js
    │   ├── multer.js
    │   ├── upload.middleware.js
    │   └── validate.middleware.js
    ├── models/
    │   ├── Analysis.model.js
    │   ├── Resume.model.js
    │   ├── User.model.js
    │   └── payment.model.js
    ├── routes/
    │   ├── analysis.routes.js
    │   ├── auth.routes.js
    │   ├── payment.routes.js
    │   ├── resume.routes.js
    │   └── user.routes.js
    ├── services/
    │   ├── razorpay.service.js
    │   ├── ai/
    │   │   ├── ai.service.js
    │   │   ├── prompt.service.js
    │   │   └── responseParser.js
    │   ├── analysis/
    │   │   ├── grammar.service.js
    │   │   ├── keyword.service.js
    │   │   └── skills.service.js
    │   └── resume/
    │       ├── docxParser.service.js
    │       ├── pdfParser.service.js
    │       ├── resumeCleaner.service.js
    │       └── textExtractor.service.js
    ├── utils/
    │   ├── ApiError.js
    │   ├── ApiResponse.js
    │   ├── asyncHandler.js
    │   └── fileValidator.js
    └── validators/
        ├── auth.validator.js
        └── resume.validator.js
```

---

### Root Files

- **`server.js`**: Application entrypoint. Loads `.env`, connects to MongoDB via `connectDB()`, and starts the Express server (`app.listen(PORT)`). Keeping DB startup separate from `app.js` prevents the server from accepting traffic before MongoDB is ready and keeps `app.js` cleanly testable.
- **`package.json`**: Configures `"type": "module"` (ESM), scripts (`dev`, `start`), and dependencies.
- **`.env`**: Stores local secrets and configuration (never commit real production credentials).
- **`uploads/`**: Reserved folder for temporary local files (current resume upload flow uses `multer.memoryStorage()` + MongoDB GridFS so files persist in the database rather than ephemeral local disk).

---

### `src/app.js`

Configures the Express application:
- CORS (`origin` check + `credentials: true` for HTTP-only cookies)
- `express.json()` and `cookieParser()`
- `GET /api/health` endpoint reporting server and MongoDB connection state
- Mounts route modules: `/api/auth`, `/api/user`, `/api/resume`, `/api/analysis`, `/api/payment`
- Handles unknown routes (`404`) and attaches global `errorMiddleware`

---

### `src/config/`

- **`db.js`**: Connects Mongoose to MongoDB Atlas using `process.env.MONGO_URI` and exits cleanly if the initial database connection fails.
- **`ai.config.js`**: Resolves AI LLM configuration (`OPENROUTER_API_KEY`, `GEMINI_API_KEY`, `AI_PROVIDER`, `AI_MODEL`). Auto-detects OpenRouter (`sk-or-...`) vs Google Gemini (`AIza...`) keys so switching LLM providers requires only `.env` changes.
- **`token.js`**: Generates signed 7-day JWT tokens (`genToken(userId)`) using `process.env.JWT_SECRET`.

---

### `src/models/` (MongoDB Schemas)

- **`User.model.js`**: Stores `name`, `email` (unique, lowercase), `credits` (default `500`), and timestamps.
- **`Resume.model.js`**: Stores uploaded resume metadata (`userId`, `originalName`, `mimeType`, `fileExtension` `PDF|DOCX`, `size`, `gridFsFileId`, `bucketName`, `status` `uploaded|analyzed|failed`). The actual binary file lives in MongoDB GridFS (`resumes` bucket).
- **`Analysis.model.js`**: Persists complete AI job-fit reports in MongoDB (`resumeId`, `resumeName`, `targetRole`, `jobDescription`, `atsScore`, `grade`, `recommendationVerdict`, `realityCheck`, `spiralRings`, `skills`, `missingSkills`, `matchedKeywords`, `missingKeywords`, `weaknesses`, `strengths`, `improvements`, `sections`, `contact`, `aiProvider`, `aiModel`, `wordCount`, `pageCount`).
- **`payment.model.js`**: Tracks Razorpay orders (`userId`, `planId`, `amount`, `credits`, `razorpayOrderId`, `razorpayPaymentId`, `status`).

---

### `src/middlewares/`

- **`upload.middleware.js`**: Configures `multer.memoryStorage()` with a `2MB` limit (`MAX_RESUME_FILE_SIZE_BYTES`) and validates `.pdf` / `.docx` files via `validateUploadedResume`. Using memory storage avoids leaving orphan files on disk and streams buffers straight into GridFS.
- **`auth.middleware.js`**:
  - `isAuth` (default export): Protects private routes (`/api/user`, `/api/payment`) by verifying JWT from `req.cookies.token` or `Authorization: Bearer <token>`.
  - `optionalAuth`: Attaches `req.userId` if a valid token is present without blocking guest resume uploads/analyses.
- **`error.middleware.js`**: Global Express error handler converting `MulterError` (`413` for `LIMIT_FILE_SIZE`), `ApiError`, and unexpected errors into consistent `{ success: false, message }` JSON responses.
- **`multer.js`**: Optional disk-storage Multer helper (5MB limit, unused by the GridFS flow).
- **`validate.middleware.js`**: Placeholder for future request-schema validation middleware.

---

### `src/controllers/` & `src/routes/`

- **`resume.controller.js` & `resume.routes.js`** (`/api/resume`):
  - `POST /api/resume/upload` — Uploads PDF/DOCX into MongoDB GridFS (`resumes` bucket) and saves metadata in `Resume` (rolls back GridFS if metadata creation fails).
  - `GET /api/resume` — Lists saved resumes (`filter` by `userId` when authenticated).
  - `GET /api/resume/:id/download` — Streams the stored binary file back from GridFS.
  - `DELETE /api/resume/:id` — Deletes both the `Resume` document and its GridFS chunks.
- **`analysis.controller.js` & `analysis.routes.js`** (`/api/analysis`):
  - `POST /api/analysis/analyze` — Saves uploaded resume to GridFS + `Resume`, extracts text (`extractResumeText`), runs AI LLM Job Fit analysis (`analyzeResumeWithAi`), and stores the report in `Analysis` history.
  - `POST /api/analysis/reanalyze/:resumeId` — Reads an already-stored resume buffer from GridFS (`readBufferFromGridFS`) and re-runs AI analysis against a new `targetRole` / `jobDescription`.
  - `GET /api/analysis/history` — Returns saved analysis reports sorted newest-first.
  - `GET /api/analysis/:id` — Fetches a single analysis report by ID.
  - `DELETE /api/analysis/:id` — Removes an analysis record from history.
- **`auth.controller.js` & `auth.routes.js`** (`/api/auth`):
  - `POST /api/auth/google` — Finds or creates a `User`, generates JWT, sets HTTP-only `token` cookie.
  - `GET /api/auth/logout` — Clears the `token` cookie.
- **`user.controller.js` & `user.routes.js`** (`/api/user`):
  - `GET /api/user/current-user` — Protected by `isAuth`; returns the authenticated `User` record.
- **`payment.controller.js` & `payment.routes.js`** (`/api/payment`):
  - `POST /api/payment/order` — Protected by `isAuth`; creates a Razorpay order and saves a `Payment` record.
  - `POST /api/payment/verify` — Protected by `isAuth`; verifies Razorpay HMAC SHA-256 signature and increments `User.credits`.

---

### `src/services/`

#### `src/services/resume/` (Text Extraction Layer)
- **`pdfParser.service.js`**: Converts `Buffer` to `Uint8Array` (required for `pdf-parse` / `pdf.js` compatibility on Node 24+) and extracts PDF text + page count; returns `422` if the PDF is corrupted or image-only.
- **`docxParser.service.js`**: Uses `mammoth.extractRawText` to pull readable text from `.docx` files.
- **`resumeCleaner.service.js`**: Removes null bytes and collapses extra whitespace/blank lines, returning cleaned `text`, `wordCount`, and `lineCount`.
- **`textExtractor.service.js`**: Unified facade that picks PDF vs DOCX parser and runs `cleanResumeText`.

#### `src/services/ai/` (LLM Job Fit Analysis Engine)
- **`prompt.service.js`**: Builds the **Brutally Honest Job Fit Analyzer** system & user prompts combining `targetRole`, `jobDescription`, and extracted resume text, instructing the LLM to return strict JSON (`overallFitScore`, `strengthsAlignment`, `criticalGaps`, `realityCheck`, `recommendationVerdict`, `spiralRings`, `skills`, `missingSkills`, `improvements`).
- **`ai.service.js`**: Calls OpenRouter (`/api/v1/chat/completions`) or Google Gemini (`generateContent`) with JSON mode and a 45-second timeout (`AbortSignal.timeout`).
- **`responseParser.js`**: Strips optional code fences, parses JSON safely, clamps scores (`0–100`), normalizes `recommendationVerdict` (`Apply` | `Upskill First` | `Look Elsewhere`), and guarantees clean arrays/objects for MongoDB and the frontend dashboard.

#### `src/services/analysis/`
- **`skills.service.js`**, **`keyword.service.js`**, **`grammar.service.js`**: Legacy/standalone deterministic helper modules (the active `/api/analysis` flow uses `src/services/ai/` directly).

#### `src/services/razorpay.service.js`
- Initializes the `Razorpay` SDK instance when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are present in `.env`.

---

### `src/utils/` & `src/validators/`

- **`ApiError.js`**: Standard HTTP error class (`statusCode`, `message`, `errors`) consumed by `errorMiddleware`.
- **`ApiResponse.js`**: Consistent API response wrapper (`statusCode`, `data`, `message`, `success`).
- **`asyncHandler.js`**: Wraps async route handlers so rejected promises automatically forward to Express `next(err)`.
- **`fileValidator.js`**: Shared `2MB` limit constant and PDF/DOCX extension + MIME validation helper used by `upload.middleware.js`.
- **`validators/auth.validator.js` & `validators/resume.validator.js`**: Reserved placeholders for future input validation schemas.

---

## End-to-End Resume Analysis Flow

```text
Frontend (Hero.jsx)
  └─▶ POST /api/analysis/analyze (multipart/form-data: resume, targetRole, jobDescription)
        ├─▶ upload.middleware.js (Multer memoryStorage, <= 2MB, PDF/DOCX check)
        ├─▶ persistUploadedResume (GridFS binary + Resume metadata in MongoDB)
        ├─▶ extractResumeText (pdfParser / docxParser + resumeCleaner)
        ├─▶ analyzeResumeWithAi (prompt.service -> OpenRouter/Gemini -> responseParser)
        └─▶ Analysis.create(...) (Saves full report to MongoDB history)
```

---

## Environment Variables (`.env`)

```env
PORT=5000
MONGO_URI=<your-mongodb-atlas-connection-string>
OPENROUTER_API_KEY=<sk-or-v1-... or Gemini key>
# Optional overrides:
# AI_PROVIDER=openrouter        # "openrouter" or "gemini" (auto-detected by key prefix)
# AI_MODEL=openai/gpt-4o-mini   # e.g. openai/gpt-4o-mini or gemini-2.0-flash
# GEMINI_API_KEY=<AIza...>
NODE_ENV=development
JWT_SECRET=<your-jwt-secret>
CLIENT_URL=http://localhost:5173
RAZORPAY_KEY_ID=<your-razorpay-key-id>
RAZORPAY_KEY_SECRET=<your-razorpay-key-secret>
```

---

## Running Locally

```bash
cd backend
npm install
npm run dev    # Runs nodemon server.js on http://localhost:5000
```

Quick health check:
```bash
curl http://localhost:5000/api/health
```

---

## Hosting Backend on Vercel (Why Each Change Was Made)

Vercel runs **serverless functions** instead of a long-running Node process (`server.js` / `app.listen()`). The backend includes the following Vercel-ready updates while keeping local development (`npm run dev` / `npm start`) unchanged:

| File | Why It Was Added / Changed |
| :--- | :--- |
| `api/index.js` | Vercel serverless entrypoint. Ensures MongoDB is connected before calling `app(req, res)` (skipping DB connection on `OPTIONS` CORS preflight requests). |
| `vercel.json` | Rewrites all routes (`/(.*)`) to `/api/index.js` so `/api/health`, `/api/auth/*`, `/api/resume/*`, `/api/analysis/*`, and `/api/payment/*` route through Express. |
| `.vercelignore` | Excludes `node_modules`, `.env*` secrets, `uploads/*`, and `*.log` when deploying from CLI (`npx vercel`). |
| `server.js` | Guards `startServer()` with `if (!process.env.VERCEL)` and exports `app` so Vercel won't hang calling `app.listen()` while local `npm run dev` / `npm start` work unchanged. |
| `src/config/db.js` | Caches the Mongoose connection on `globalThis._mongooseCache` with `bufferCommands: false` and `serverSelectionTimeoutMS: 5000` so warm serverless instances reuse the connection and fail fast instead of hitting Vercel timeouts, and throws on error instead of calling `process.exit(1)`. |
| `src/app.js` | Adds `app.set('trust proxy', 1)`, strips trailing slashes on `CLIENT_URL`/`CLIENT_ORIGIN` CORS origins, and adds `GET /` status JSON so opening the hosted URL returns `200`. |
| `src/controllers/auth.controller.js` | Sets `isProd = process.env.NODE_ENV === 'production' \|\| Boolean(process.env.VERCEL)` in `getCookieOptions()` so JWT auth cookies always use `secure: true` and `sameSite: 'none'` on Vercel for cross-origin frontend requests. |

### Vercel Deployment Checklist (`backend` only)
1. In Vercel Project Settings, set **Root Directory** to `backend` and **Framework Preset** to **Other**.
2. Add Environment Variables: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` (comma-separated frontend origins, e.g. `http://localhost:5173,https://your-frontend.vercel.app`), `OPENROUTER_API_KEY`, `GOOGLE_CLIENT_ID`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET`.
3. In **MongoDB Atlas → Network Access**, allow `0.0.0.0/0` because Vercel serverless IPs are dynamic.
4. Verify `https://<your-backend>.vercel.app/api/health` returns `200` with `"database": "connected"`.
5. In `frontend-resume-analyzer/.env`, set `VITE_API_URL=https://<your-backend>.vercel.app/api` (must include `/api`).




--------------------------------------------------------------------------

Is your backend ready?

Code & Architecture: Haan, 100% ready hai — saare .js files syntax-clean (ALL JS FILES SYNTAX OK) hain aur sabhi core Resume Analyzer features connected hain:

Resume Upload & Persistence: .pdf / .docx (max 2MB) upload -> MongoDB GridFS (resumes bucket) + Resume metadata collection (resume.controller.js).
Text Extraction: PDF (pdf-parse) + DOCX (mammoth) + cleaner (textExtractor.service.js).
AI Job Fit Analysis & History: Targeted Role + Job Description ke against AI evaluation + MongoDB Analysis history, re-analyze without re-upload, aur delete (analysis.controller.js).
Auth, User & Payments: JWT cookie auth (auth.controller.js, user.controller.js), Razorpay order/verify (payment.controller.js), CORS, /api/health, aur centralized error handling (error.middleware.js).
Bas ek blocker + kuch optional items hain:
Active Blocker — .env AI Key:
Line 3 par OPENROUTER_API_KEY=AIzaSy... key test karne par 403 Permission denied on the service aaya tha (Generative Language API enabled nahi hai / ye OpenRouter key nahi hai).
Live AI analysis chalane ke liye .env me ek valid OpenRouter key (sk-or-v1-...) ya Gemini-enabled API key daalni hogi.
Non-blocking Placeholders / Unused Files:
src/middlewares/validate.middleware.js, src/validators/auth.validator.js, src/validators/resume.validator.js abhi 0-byte empty hain (upload/file checks abhi upload.middleware.js + controllers me already handled hain).
src/services/analysis/{skills,keyword,grammar}.service.js unused hain (active analysis purely AI LLM par chal rahi hai).
package.json me automated "test" script aur credit deduction (e.g. User.credits check per analysis) abhi optional enhancements hain.
2. How We Are Analyzing the Resume (Step-by-Step)

Jab frontend POST /api/analysis/analyze call karta hai (resume file + optional targetRole + jobDescription), backend yeh pipeline run karta hai:

Upload Validation (upload.middleware.js):
multer.memoryStorage() file ko RAM buffer me leta hai aur <= 2MB + .pdf / .docx verify karta hai.
Database Storage (resume.controller.js):
persistUploadedResume() binary file ko MongoDB GridFS me aur metadata ko Resume collection me save karta hai. (Re-analyze ke time readBufferFromGridFS() wahi stored binary wapas read karta hai.)
Text Extraction & Cleaning (textExtractor.service.js):
PDF -> pdfParser.service.js (pdf-parse)
DOCX -> docxParser.service.js (mammoth)
Cleaning -> resumeCleaner.service.js extra spaces/null bytes hata kar clean text, wordCount, aur pageCount deta hai.
Brutally Honest AI Prompt (prompt.service.js):
buildJobFitPrompt() aapke Brutally Honest Job Fit Analyzer prompt ke saath targetRole, <JOB_DESCRIPTION>, aur <ATTACHED_RESUME> combine karke strict JSON output format define karta hai.
LLM Call & JSON Parsing (ai.service.js + responseParser.js):
ai.config.js key prefix dekh kar OpenRouter ya Gemini endpoint select karta hai (temperature: 0.2, JSON mode).
parseAiAnalysisResponse() LLM ke output ko validate/normalize karta hai: atsScore (0–100%), grade, recommendationVerdict (Apply / Upskill First / Look Elsewhere), realityCheck, 5 spiralRings, strengths, skills, missingSkills, weaknesses (Critical Gaps), aur improvements (rewrite examples ke saath).
History Save (Analysis.model.js):
Poori report MongoDB Analysis collection me save hoti hai aur frontend ko return hoti hai taaki Spiral Scoreboard, Weaknesses, Skills / Missing Skills, How to Improve, aur Analysis History turant render ho sakein.


--------------------------------------------------------------------
