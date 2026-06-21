# DevDaily

> Become a better engineer in just 10 minutes a day.

DevDaily is a structured daily-learning platform for software engineers. It delivers one carefully selected concept every day based on the user's chosen learning path — taking approximately **5–15 minutes per day**.

This is not another coding course platform. The internet already has thousands of tutorials, videos, bootcamps, and courses. The problem developers face today is **information overload**. DevDaily solves this by creating a consistent, structured learning habit without overwhelming the user.

---

## The Problem

- Developers don't know what to learn next.
- Tutorial fatigue is real — hours of videos with no retention.
- Most platforms assume users have unlimited time.
- No structured progression — learners jump between random topics.

## The Solution

- **One concept per day** — carefully curated and ordered.
- **5–15 minute lessons** — fits any schedule.
- **Understanding over completion** — not just "what", but "why" and "how".
- **Structured learning paths** — learn concepts in the correct order.

---

## Learning Paths

### Frontend Path
Internet Fundamentals · Browser Architecture · HTML · CSS · DOM · Event Loop · Rendering · React Fundamentals · State Management · Virtual DOM · Reconciliation · Hydration · Performance Optimization · Accessibility

### Backend Path
HTTP · REST APIs · Authentication · Authorization · Sessions · JWT · Databases · SQL · Indexing · Caching · Queues · Event-Driven Architecture · Distributed Systems · Microservices

### DevOps Path
Linux · Networking · DNS · Containers · Docker · Kubernetes · CI/CD · Monitoring · Logging · Cloud Computing · Scaling · Reliability

### System Design Path
Scalability · Load Balancing · Databases · Caching · Replication · Sharding · Message Queues · High Availability

---

## Daily Lesson Structure

Every lesson follows a consistent 8-section format:

| Section | Description |
|---|---|
| **The Problem** | Why this concept was created — the real-world need. |
| **The Concept** | Simple explanation with analogies where needed. |
| **How It Works Internally** | The behind-the-scenes flow (the most important section). |
| **Production Usage** | How real companies like Netflix, Uber, and Stripe use it. |
| **Common Mistakes** | Practical awareness — what to avoid. |
| **Interview Perspective** | Common questions and scenarios. |
| **Quick Quiz** | 5 questions for retention (not grading). |
| **One Minute Summary** | The key takeaway. |

---

## Features

- **Daily Concept Delivery** — one concept per day based on your path.
- **Progress Tracking** — see what you've learned and what's next.
- **Quiz System** — reinforce retention with daily quizzes.
- **Streak Tracking** — maintain daily streaks (7, 30, 100 days).
- **Experience Points** — earn XP for lessons and quizzes.
- **Skill Levels** — progress through levels per path.
- **Achievement System** — unlock achievements for milestones.
- **AI Tutor** — "Explain Like I'm 12", "Go Deeper", and ask questions about today's lesson.
- **Personalized Learning** — AI identifies weak areas and recommends concepts.
- **Knowledge Graph** — visual map of what you know and what to learn next.
- **Interview Preparation** — each concept includes interview questions and scenarios.
- **Resume Relevance** — see where each concept appears in real engineering roles.

---

## Target Audience

- **Primary**: Junior developers, bootcamp graduates, self-taught developers.
- **Secondary**: Intermediate developers wanting stronger foundations or preparing for interviews.
- **Tertiary**: University students learning software engineering.

---

## Product Vision

> Become the **Duolingo of Software Engineering** — daily learning, structured progression, consistency, clear explanations, and knowledge retention.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js](https://nextjs.org/) (React) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS |
| **Database** | PostgreSQL |
| **ORM** | Prisma |
| **Authentication** | NextAuth.js |
| **AI Integration** | OpenAI API / Vercel AI SDK |

---

## Getting Started

### Prerequisites

- **Node.js** >= 18.x
- **npm**, **yarn**, or **pnpm**
- **PostgreSQL** (local or remote)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/devdaily.git
cd devdaily

# Install dependencies
npm install
# or
yarn install
# or
pnpm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL, NextAuth secret, etc.

# Set up the database
npx prisma migrate dev

# Start the development server
npm run dev
# or
yarn dev
# or
pnpm dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
src/
├── app/              # Next.js App Router pages
├── components/       # Reusable UI components
├── lib/              # Utility functions and shared logic
├── server/           # Server-side logic (API routes, actions)
└── styles/           # Global styles
prisma/
└── schema.prisma     # Database schema
```

---

## License

[MIT](LICENSE)
