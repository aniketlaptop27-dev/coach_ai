# Coach AI

A sales-coaching web app that helps reps review calls, write outreach and sharpen their pitch, powered by Llama 3.3 70B on Groq.

## What it does

- **Call Audit:** paste a sales call transcript or email thread and get an analysis of objections and how likely the deal is to close
- **Scripting:** enter your role, product, product description and target audience, and get a cold-outreach script with a multi-step email sequence
- **Pitch Evaluation:** paste a pitch script and get it graded on clarity, persuasion and conviction
- **Overview:** a dashboard that links to each tool

## How it works

The React frontend never talks to the AI provider directly. Every request goes to a serverless function (`api/groq.js`) on Vercel, which:

- keeps the Groq API key on the server, so it never reaches the browser
- checks each request: POST only, valid JSON, non-empty text, at most 4,000 characters
- returns clear error messages when the AI service is busy or unavailable, instead of an empty answer
- logs only error status codes, never what users type or what the model replies

## Tech stack

React 19, Vite, Tailwind CSS, lucide-react icons, a Vercel serverless function, and the Groq API (`llama-3.3-70b-versatile`).

## Run it locally

You need Node.js 20 or newer and a free API key from [console.groq.com](https://console.groq.com).

```bash
git clone https://github.com/aniketlaptop27-dev/coach_ai.git
cd coach_ai
npm install
```

The AI calls go through the serverless function in `api/`, so run the app with the Vercel CLI, which serves both the frontend and the function:

```bash
npm install -g vercel
echo "GROQ_API_KEY=your_key_here" > .env.local
vercel dev
```

Then open the address it prints. (`npm run dev` starts only the frontend, so the AI tools won't answer.)

## Deploy

1. Import the repository on [vercel.com](https://vercel.com).
2. Add an environment variable `GROQ_API_KEY` with your Groq key.
3. Deploy. Vercel builds the frontend and deploys `api/groq.js` as a serverless function automatically.

## Scripts

- `npm run dev`: frontend only
- `npm run build`: production build
- `npm run lint`: ESLint
- `npm run preview`: preview the production build
