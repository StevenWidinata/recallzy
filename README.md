# Recallzy

Recallzy turns your study material into a quiz and explains every answer, whether you got it right or wrong. Give it a PDF, photos of your notes, a Word or PowerPoint file, or pasted text.

Live at [recallzy.vercel.app](https://recallzy.vercel.app).

![The Recallzy landing page: a page of highlighted psychology notes, half covered by a sheet of blue film that hides the highlighted words](docs/landing.png)

The look comes from an old way of studying: highlight your notes, lay a sheet of coloured film over them so the highlighted words disappear, and test yourself. In Recallzy, anything under the blue film is still hidden, and yellow marks what to remember.

![A quiz question answered wrong: the panel on the right explains why the chosen answer is wrong and why the correct one is right](docs/quiz.png)

## Features

- Add up to 5 files per quiz (PDF, photos, `.docx`, `.pptx`), or paste your notes.
- Four question types: multiple choice, true/false, short answer (small typos are accepted) and flashcards.
- Each explanation covers why your answer was wrong, why the right one is right, and where to find it in your material.
- Retry only the questions you missed, or practice one of your weakest topics from the My quizzes page.
- Questions are written in the language of your material.
- The whole quiz works from the keyboard, and the app follows your device's light or dark mode.
- It runs on the free plans of Google Gemini, Supabase and Vercel. Each user gets a daily number of new quizzes, and can add their own free Gemini key to remove that limit.

## Tech stack

Next.js (App Router, TypeScript), Tailwind CSS, Supabase (auth, Postgres, storage) and Google Gemini (`@google/genai`).

## Run it on your computer

1. **Install [Node.js](https://nodejs.org) (LTS).**
2. **Create a free Supabase project** at [supabase.com](https://supabase.com).
   - Open **SQL Editor → New query**, paste everything from [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql), and click **Run**.
   - Go to **Authentication → Sign In / Providers → Email** and turn **Confirm email** off (Supabase's free email sender only sends a few emails per hour).
3. **Get a free Gemini API key** at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).
4. **Add your keys:** copy `.env.local.example` to `.env.local` and fill it in:

   | Variable | Where to find it |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → Data API |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys (publishable) |
   | `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys (secret). Keep it private. |
   | `GEMINI_API_KEY` | Google AI Studio |
   | `GEMINI_MODEL` | `gemini-3.5-flash` |
   | `DAILY_QUIZ_LIMIT` | New quizzes per user per day with the shared key (default `5`) |
   | `GEMINI_API_KEYS` | *Optional.* Extra keys, comma-separated, used when the first runs out |
   | `GEMINI_MODELS` | *Optional.* Your own fallback model list, comma-separated |

5. **Start it:**

   ```bash
   npm install
   npm run dev
   ```

   Open <http://localhost:3000>, create an account and make your first quiz.

## Put it online (Vercel, free)

1. Sign up at [vercel.com](https://vercel.com) with your GitHub account.
2. Click **Add New → Project**, pick the `recallzy` repository, and click **Import**.
3. Under **Environment Variables**, add the variables from your `.env.local`.
4. Click **Deploy**. Every push to `main` deploys automatically after that.
5. In Supabase → **Authentication → URL Configuration**, set **Site URL** to your new Vercel address.

## How it works

1. The browser uploads files straight to a private Supabase Storage folder for that user.
2. `POST /api/generate` checks the daily limit, reads the files (PDFs and images go to Gemini directly; Word/PowerPoint text is extracted first) and asks Gemini for a quiz in a strict JSON format.
3. The AI is called once per quiz. Taking it, retrying and studying flashcards make no more AI calls.
4. If a model is out of free quota, overloaded or too slow, Recallzy switches to the next model (`gemini-3.5-flash` → `gemini-3.6-flash` → `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite`), and across every key in `GEMINI_API_KEYS`. Each model has its own free quota, so this multiplies how many quizzes the site can make per day. Exhausted model/key pairs are skipped for a while so later requests go straight to one that works.
5. Row Level Security in Postgres makes sure every user only ever sees their own materials, quizzes and answers.

## Project structure

```
app/
  page.tsx                 landing page
  login/                   sign in / create account
  new/                     upload + quiz settings
  quiz/[id]/               quiz player and results
  flashcards/[id]/         flashcard study mode
  dashboard/               My quizzes: quiz list and weakest topics
  settings/                own Gemini key, daily usage
  opengraph-image.png      picture shown when the link is shared
  api/generate/            files → Gemini → saved quiz
  api/attempts/            saves finished quiz attempts
components/                shared interface parts
lib/
  gemini.ts                prompt, JSON schema, Gemini call
  extract.ts               Word / PowerPoint text extraction
  grading.ts               typo-tolerant short-answer grading
  limits.ts                daily usage limit
  supabase/                Supabase clients + session proxy
supabase/migrations/       database schema
```
