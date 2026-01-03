# ProNote Intelligence Pro

A high-performance, professional communication architect designed to transform informal notes into ready-to-send business messages using OpenAI and Supabase.

## Features

- **Smart Rewriting**: Convert any raw message into polished professional notes
- **3 Variant Outputs**: Each submission generates three options:
  - Variant A: Short paragraph (≤80 words) with explicit next step
  - Variant B: One-line summary + bullet action item
  - Variant C: 1-2 sentence status with CTA
- **Customizable Options**: Audience (Client/Vendor/Internal), Tone (Formal/Neutral/Warm), Channel (WhatsApp/Email/Slack)
- **Deadline Support**: Include specific deadlines in your outputs
- **Quick Inserts**: One-click buttons for common phrases
- **Templates**: Save and reuse message templates
- **History**: Last 50 outputs saved locally (or in database when signed in)
- **Authentication**: Email magic link sign-in via Supabase
- **Cloud Sync**: Templates and history synced across devices when signed in
- **Keyboard Shortcuts**: `Cmd/Ctrl+Enter` to generate, `Cmd/Ctrl+Shift+C` to copy Variant A

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand (with localStorage persistence)
- **API Calls**: React Query
- **AI**: OpenAI GPT-4o-mini
- **Database & Auth**: Supabase

## Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- OpenAI API key
- Supabase project (for auth & database)

### 1. Clone and Install

```bash
git clone <repo-url>
cd ProNote
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
# OpenAI - Get from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-your-openai-api-key-here

# Supabase - Get from: https://supabase.com/dashboard (Project Settings > API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Set Up Supabase Database

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Run the schema from `supabase/schema.sql`

This creates:
- `templates` table with RLS policies
- `history` table with RLS policies (auto-limited to 50 per user)
- Required indexes and triggers

### 4. Configure Auth (Email Magic Links)

1. In Supabase dashboard, go to **Authentication > Providers**
2. Ensure **Email** provider is enabled
3. Go to **Authentication > URL Configuration**
4. Add `http://localhost:3000/auth/callback` to **Redirect URLs**
5. For production, also add your production URL

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key | Yes |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes (for auth/db) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key | Yes (for auth/db) |

## API

### POST /api/rewrite

Rewrites a message into professional variants.

**Request Body:**
```json
{
  "message": "string (required, min 5 chars)",
  "audience": "client" | "vendor" | "internal",
  "tone": "formal" | "neutral" | "warm",
  "channel": "whatsapp" | "email" | "slack",
  "deadline": "ISO date string (optional)",
  "language": "string (optional)"
}
```

**Response:**
```json
{
  "variantA": "string",
  "variantB": "string",
  "variantC": "string",
  "meta": {
    "wordCountA": "number",
    "assumptions": "string (optional)"
  }
}
```

## Project Structure

```
src/
├── app/
│   ├── api/rewrite/route.ts   # API endpoint
│   ├── auth/callback/route.ts # Auth callback handler
│   ├── globals.css            # Tailwind styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main page
├── components/
│   ├── AuthModal.tsx          # Sign-in modal
│   ├── HistoryPanel.tsx       # History drawer
│   ├── InputSection.tsx       # Message + options
│   ├── OutputSection.tsx      # 3 variant cards
│   ├── Providers.tsx          # React Query wrapper
│   ├── TemplateManager.tsx    # Save/load templates
│   └── UserMenu.tsx           # User avatar + menu
├── hooks/
│   ├── useAuth.ts             # Auth state hook
│   ├── useDbSync.ts           # Database sync hook
│   ├── useKeyboardShortcuts.ts
│   └── useRewrite.ts
├── lib/
│   ├── openai.ts              # OpenAI client
│   ├── supabase/              # Supabase clients
│   │   ├── client.ts          # Browser client
│   │   ├── middleware.ts      # Session middleware
│   │   └── server.ts          # Server client
│   └── utils.ts
├── stores/
│   └── app-store.ts           # Zustand store
└── types/
    └── index.ts
```

## Deployment

### Vercel

```bash
npm install -g vercel
vercel
```

Add environment variables in Vercel project settings:
- `OPENAI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Update Supabase redirect URLs to include your production domain.

## License

MIT
