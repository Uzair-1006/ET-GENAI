# TaskFlow AI - Multi-Agent Task Pipeline Frontend

A modern, sleek Next.js frontend for the multi-agent task extraction system. Positioned as a production SaaS product.

## Pages

### 1. Home (`/`)
- Product landing page
- Features showcase
- Stats and social proof
- Call-to-action buttons

### 2. How It Works (`/how-it-works`)
- Detailed pipeline explanation
- Step-by-step breakdown of each stage
- Self-correction loop visualization
- Agent collaboration flow

### 3. AI Agents (`/agents`)
- Individual agent profiles
- Capabilities and stats
- Input/output specifications
- Prompt structure preview

### 4. Dashboard (`/dashboard`)
- Real-time stats from backend
- Agent activity monitoring
- Recent tasks and logs
- Quick actions

### 5. Try It (`/try-it`)
- Live demo with actual backend
- Real-time agent visualization
- Task results with full metadata
- Decision trail audit log

## Features

- **Modern Dark Theme** - Glass-morphism UI with blur effects
- **Smooth Animations** - Pulse, slide, and glow effects
- **Real-time Agent Display** - Watch agents process in sequence
- **Responsive Design** - Works on desktop and mobile
- **API Integration** - Connects to FastAPI backend
- **Error Handling** - Graceful fallback when backend is offline

## Tech Stack

- **Next.js 14** - App Router
- **React 18** - UI Components
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

## Getting Started

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Backend (in another terminal)

```bash
cd backend
python main.py
```

### 3. Start Frontend

```bash
cd frontend
npm run dev
```

### 4. Open Browser

Navigate to: http://localhost:3000

## Project Structure

```
frontend/src/app/
├── page.tsx              # Home page
├── how-it-works/
│   └── page.tsx         # How It Works page
├── agents/
│   └── page.tsx         # AI Agents page
├── dashboard/
│   └── page.tsx         # Dashboard page
├── try-it/
│   └── page.tsx         # Demo/try-it page
├── layout.tsx           # Root layout
└── globals.css          # Global styles
```

## API Configuration

The frontend connects to `http://localhost:8000` by default. To change this:

```env
# Create .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run linter
```

## Key Components

### Agent Pipeline Visualization
Shows the 4-agent workflow: Parser → Planner → Monitor → Supervisor

### Task Cards
Color-coded priority levels with owner, deadline, and status

### Decision Trail
Full audit log of agent reasoning with timestamps

### Dashboard Stats
Real-time metrics from the backend API

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend API URL |

## Troubleshooting

**Backend not connecting:**
1. Ensure backend is running on port 8000
2. Check `NEXT_PUBLIC_API_URL` environment variable
3. Try accessing http://localhost:8000/health directly

**Styles not loading:**
1. Run `npm install` again
2. Check Tailwind is properly configured
3. Clear `.next` cache: `rm -rf .next`
