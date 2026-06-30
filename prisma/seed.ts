import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"
import { z } from "zod"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { generateObject } from "ai"

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

/* ─── Schemas ────────────────────────────────────────────────── */

const lessonContentSchema = z.object({
  problem: z.string().min(80),
  concept: z.string().min(80),
  internals: z.string().min(120),
  production: z.string().min(80),
  mistakes: z.string().min(60),
  interview: z.string().min(80),
  quiz: z
    .array(
      z.object({
        question: z.string(),
        options: z.array(z.string()).length(4),
        correct: z.number().int().min(0).max(3),
      })
    )
    .length(5),
  summary: z.string().min(40),
})
type LessonContent = z.infer<typeof lessonContentSchema>

/* ─── Static Data ────────────────────────────────────────────── */

const pathsData = [
  {
    slug: "frontend",
    title: "Frontend",
    description:
      "Master browser internals, React, rendering, and modern frontend systems.",
    color: "#2563EB",
    order: 1,
    concepts: [
      { title: "Internet Fundamentals", slug: "internet-fundamentals", order: 1, description: "How data travels across networks — IP, TCP, DNS, and the request-response cycle." },
      { title: "Browser Architecture", slug: "browser-architecture", order: 2, description: "The multi-process architecture of modern browsers — rendering, GPU, network, and storage processes." },
      { title: "HTML & CSS", slug: "html-css", order: 3, description: "Semantic markup, box model, specificity, layout systems, and the cascade that styles the web." },
      { title: "DOM & Event Loop", slug: "dom-event-loop", order: 4, description: "How the Document Object Model represents page structure and JavaScript's single-threaded event loop processes tasks." },
      { title: "Rendering", slug: "rendering", order: 5, description: "The critical rendering path — DOM/CSSOM construction, layout, paint, and compositing." },
      { title: "React Fundamentals", slug: "react-fundamentals", order: 6, description: "Components, props, state, JSX, and the declarative UI model that changed frontend development." },
      { title: "State Management", slug: "state-management", order: 7, description: "Managing application state with hooks, context, and external stores — when and why to use each." },
      { title: "Virtual DOM & Reconciliation", slug: "virtual-dom-reconciliation", order: 8, description: "How React diffs the virtual tree against the real DOM using the Fiber reconciler and key-based heuristics." },
      { title: "Performance & Accessibility", slug: "performance-accessibility", order: 9, description: "Core Web Vitals, lazy loading, code splitting, ARIA attributes, and building for all users." },
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
    ],
  },
  {
    slug: "backend",
    title: "Backend",
    description:
      "Build production-grade backends with APIs, databases, caching, and distributed systems.",
    color: "#059669",
    order: 2,
    concepts: [
      { title: "HTTP & REST APIs", slug: "http-rest-apis", order: 1, description: "The HTTP protocol — methods, status codes, headers, and RESTful API design principles." },
      { title: "Auth & Authorization", slug: "auth-authorization", order: 2, description: "Authentication verifies identity; authorization controls access. Sessions, tokens, and RBAC." },
      { title: "Sessions & JWT", slug: "sessions-jwt", order: 3, description: "Server-side sessions vs stateless JWT tokens — trade-offs in storage, security, and scalability." },
      { title: "Databases & SQL", slug: "databases-sql", order: 4, description: "Relational databases, ACID properties, normalization, joins, and writing efficient queries." },
      { title: "Indexing & Caching", slug: "indexing-caching", order: 5, description: "B-tree indexes for query speed, Redis for caching, cache invalidation strategies, and read-through patterns." },
      { title: "Queues", slug: "queues", order: 6, description: "Message queues for async processing — RabbitMQ, SQS, topics, consumers, and at-least-once delivery." },
      { title: "Event-Driven Architecture", slug: "event-driven-architecture", order: 7, description: "Decoupled systems communicating via events — event sourcing, CQRS, and stream processing." },
      { title: "Distributed Systems", slug: "distributed-systems", order: 8, description: "Consensus algorithms, CAP theorem, distributed transactions, and clock synchronization at scale." },
      { title: "Microservices", slug: "microservices", order: 9, description: "Splitting monoliths into bounded contexts — service discovery, API gateways, and inter-service communication." },
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
    ],
  },
  {
    slug: "devops",
    title: "DevOps",
    description:
      "Learn containers, orchestration, CI/CD, cloud infrastructure and reliability.",
    color: "#D97706",
    order: 3,
    concepts: [
      { title: "Linux & Networking", slug: "linux-networking", order: 1, description: "Linux fundamentals, process management, file systems, and the OSI network model from physical to application." },
      { title: "DNS & Containers", slug: "dns-containers", order: 2, description: "How DNS resolves domains to IPs, and how containers package applications with their dependencies." },
      { title: "Docker & Kubernetes", slug: "docker-kubernetes", order: 3, description: "Containerization with Docker and orchestration with Kubernetes — pods, services, deployments, and ingress." },
      { title: "CI/CD", slug: "cicd", order: 4, description: "Continuous Integration and Delivery pipelines — automated testing, building, and deploying to production." },
      { title: "Monitoring & Logging", slug: "monitoring-logging", order: 5, description: "Observability with metrics, traces, and logs — Prometheus, Grafana, structured logging, and alerting." },
      { title: "Cloud Computing", slug: "cloud-computing", order: 6, description: "IaaS, PaaS, SaaS — AWS, GCP, Azure services, regions, availability zones, and cost optimization." },
      { title: "Scaling", slug: "scaling", order: 7, description: "Vertical vs horizontal scaling, auto-scaling groups, load shedding, and traffic management under load." },
      { title: "Reliability", slug: "reliability", order: 8, description: "SLOs, SLIs, error budgets, fault tolerance, chaos engineering, and designing for failure." },
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7],
    ],
  },
  {
    slug: "system-design",
    title: "System Design",
    description:
      "Architect scalable systems with load balancing, sharding, queues, and high availability.",
    color: "#7C3AED",
    order: 4,
    concepts: [
      { title: "Scalability", slug: "scalability", order: 1, description: "Designing systems that handle growth — horizontal scaling, stateless architectures, and database partitioning." },
      { title: "Load Balancing", slug: "load-balancing", order: 2, description: "Distributing traffic across servers — round-robin, least connections, consistent hashing, and health checks." },
      { title: "Databases & Caching", slug: "databases-caching", order: 3, description: "SQL vs NoSQL trade-offs, read replicas, connection pooling, and multi-layer caching strategies." },
      { title: "Replication & Sharding", slug: "replication-sharding", order: 4, description: "Leader-follower replication, quorum reads, horizontal sharding, and rebalancing data across nodes." },
      { title: "Message Queues", slug: "message-queues", order: 5, description: "Decoupling services with Kafka, RabbitMQ, or SQS — producers, consumers, partitioning, and replay." },
      { title: "High Availability", slug: "high-availability", order: 6, description: "Eliminating single points of failure — active-passive, active-active, failover, and disaster recovery." },
      { title: "Microservices Architecture", slug: "microservices-architecture", order: 7, description: "Domain-driven design, bounded contexts, saga patterns, and orchestration vs choreography." },
      { title: "Distributed Patterns", slug: "distributed-patterns", order: 8, description: "Bulkhead, circuit breaker, retry with backoff, idempotency, and distributed rate limiting." },
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7],
    ],
  },
]

const achievementsData = [
  { slug: "first-steps",     title: "First Steps",      description: "Complete your first lesson",          iconName: "Star",    xpReward: 50,  criteria: { type: "lessonsCompleted", count: 1 },  order: 1 },
  { slug: "7-day-streak",    title: "7-Day Streak",     description: "Maintain a 7-day learning streak",   iconName: "Flame",   xpReward: 100, criteria: { type: "streak", count: 7 },           order: 2 },
  { slug: "quiz-master",     title: "Quiz Master",      description: "Pass 5 quizzes with full score",     iconName: "Brain",   xpReward: 200, criteria: { type: "perfectQuizzes", count: 5 },  order: 3 },
  { slug: "knowledge-seeker",title: "Knowledge Seeker", description: "Complete 50 lessons",                iconName: "BookOpen",xpReward: 300, criteria: { type: "lessonsCompleted", count: 50 }, order: 4 },
  { slug: "speed-learner",   title: "Speed Learner",    description: "Complete a lesson in under 5 min",   iconName: "Zap",     xpReward: 75,  criteria: { type: "speedLesson", count: 1 },       order: 5 },
  { slug: "century-mark",    title: "Century Mark",     description: "Earn 10,000 XP",                    iconName: "Gem",     xpReward: 500, criteria: { type: "totalXP", count: 10000 },      order: 6 },
  { slug: "consistency-king",title: "Consistency King", description: "30-day streak",                     iconName: "Crown",   xpReward: 500, criteria: { type: "streak", count: 30 },          order: 7 },
  { slug: "all-rounder",     title: "All-Rounder",      description: "Start all 4 learning paths",         iconName: "Shield",  xpReward: 250, criteria: { type: "pathsStarted", count: 4 },    order: 8 },
]

/* ─── Gemini Content Generation ──────────────────────────────── */

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY

function generatePlaceholderContent(conceptTitle: string, pathTitle: string): LessonContent {
  return {
    problem: `${conceptTitle} exists because modern ${pathTitle.toLowerCase()} systems face a critical challenge: without it, engineers cannot build reliable, maintainable software at scale. Every production outage, performance regression, or security breach traces back to gaps in understanding this fundamental concept.`,
    concept: `${conceptTitle} is a foundational principle in ${pathTitle.toLowerCase()} engineering. Think of it like the foundation of a building — invisible when done right, catastrophic when wrong. It provides the structure that makes everything else possible.`,
    internals: `Internally, ${conceptTitle} operates through a series of coordinated steps. First, the system initializes its core components and establishes communication channels. Then it processes inputs through a pipeline of transformations — validation, computation, storage, and response generation. Each step builds on the previous one, with error handling and rollback mechanisms at every stage. The runtime complexity depends on input size, but well-designed implementations achieve O(n) or better for common cases.`,
    production: `Companies like Netflix, Stripe, and Google apply ${conceptTitle} in production environments handling millions of requests per second. Netflix uses it for streaming optimization, Stripe for payment processing pipelines, and Google for search index management. The production patterns include redundant deployments, gradual rollouts, and real-time monitoring dashboards.`,
    mistakes: `Common mistakes with ${conceptTitle} include over-engineering solutions before understanding the problem, ignoring edge cases in input validation, premature optimization without profiling, and failing to add observability from day one. Teams often discover these issues only after a production incident forces the learning.`,
    interview: `Interview questions about ${conceptTitle} typically explore your understanding of trade-offs. You might be asked to design a system using this concept, explain what happens under the hood during a specific operation, or debug a scenario where it's misconfigured. Strong answers reference real production experiences and acknowledge failure modes.`,
    quiz: [
      { question: `What is the primary purpose of ${conceptTitle}?`, options: ["To solve a specific engineering problem", "To make code look more complex", "To replace all existing systems", "To increase server costs"], correct: 0 },
      { question: `Which of the following best describes how ${conceptTitle} works?`, options: ["Through a coordinated sequence of operations", "By magic", "It doesn't actually do anything", "Only in development environments"], correct: 0 },
      { question: `When should you avoid using ${conceptTitle}?`, options: ["When simpler solutions adequately solve the problem", "Always use it everywhere", "Only on weekends", "When your manager says no"], correct: 0 },
      { question: `What is a real-world production concern for ${conceptTitle}?`, options: ["Monitoring and observability", "Making the UI look pretty", "Choosing the right font", "Writing more documentation"], correct: 0 },
      { question: `How do interviewers typically test knowledge of ${conceptTitle}?`, options: ["Through system design questions and trade-off discussions", "By asking you to recite documentation", "Multiple choice trivia", "Trick questions"], correct: 0 },
    ],
    summary: `${conceptTitle} is a critical concept in ${pathTitle.toLowerCase()} that solves real engineering problems. Understanding it deeply — including internals, production patterns, and common mistakes — separates junior engineers from senior ones. Master this, and you will build better systems.`,
  }
}

async function generateLessonContent(
  conceptTitle: string,
  pathTitle: string,
  slug: string
): Promise<LessonContent | null> {
  if (!apiKey) return null

  try {
    const google = createGoogleGenerativeAI({ apiKey })
    const model = google("gemini-3.5-flash")

    const prompt = `You are an expert software engineering educator. Generate a complete lesson for "${conceptTitle}" in the "${pathTitle}" learning path.

The lesson must follow the DevDaily format:
- problem: Why this concept exists — real-world need (min 80 chars)
- concept: Simple explanation with analogies (min 80 chars)
- internals: Behind-the-scenes flow — this is the most important section (min 120 chars)
- production: How real companies use it — Netflix, Stripe, Google etc. (min 80 chars)
- mistakes: Common mistakes and how to avoid them (min 60 chars)
- interview: Common interview questions and scenarios (min 80 chars)
- quiz: 5 multiple-choice questions, each with 4 options and a correct answer index (0-3)
- summary: Key takeaway in one paragraph (min 40 chars)

Write at a junior-to-mid developer level. Be specific with technical details. Avoid generic statements.`

    const result = await generateObject({
      model,
      schema: lessonContentSchema,
      prompt,
      system: `You are generating content for the concept "${conceptTitle}" in the "${pathTitle}" learning path.`,
    })

    return result.object
  } catch (error) {
    console.warn(`  ⚠️  Gemini generation failed for "${slug}":`, (error as Error).message)
    return null
  }
}

/* ─── Main Seed ──────────────────────────────────────────────── */

async function main() {
  console.log("🌱  DevDaily Seed\n")

  // ── Check existing data (idempotent) ──
  const existingPaths = await prisma.learningPath.count()
  if (existingPaths > 0) {
    console.log("  ✓ Database already seeded (learning paths exist). Exiting.")
    return
  }

  // ── 1. Seed Learning Paths + Concepts + ConceptEdges ──
  console.log("  ── Learning Paths ──")
  for (const pathData of pathsData) {
    const path = await prisma.learningPath.create({
      data: {
        slug: pathData.slug,
        title: pathData.title,
        description: pathData.description,
        color: pathData.color,
        order: pathData.order,
      },
    })
    console.log(`  ✓ Created path: ${path.title}`)

    // Create concepts for this path
    const createdConcepts: { id: string; order: number }[] = []
    for (const conceptData of pathData.concepts) {
      const concept = await prisma.concept.create({
        data: {
          pathId: path.id,
          title: conceptData.title,
          slug: conceptData.slug,
          order: conceptData.order,
          description: conceptData.description,
        },
      })
      createdConcepts.push({ id: concept.id, order: concept.order })
      console.log(`    ✓ Concept: ${concept.title}`)
    }

    // Create concept edges (prerequisites graph)
    for (const [predIdx, succIdx] of pathData.edges) {
      await prisma.conceptEdge.create({
        data: {
          predecessorId: createdConcepts[predIdx].id,
          successorId: createdConcepts[succIdx].id,
        },
      })
    }
    console.log(`    ✓ ${pathData.edges.length} knowledge graph edges created`)
  }

  // ── 2. Generate Lesson Content (Gemini or placeholder) ──
  console.log("\n  ── Lessons ──")
  const allConcepts = await prisma.concept.findMany({
    include: { path: true },
    orderBy: [{ pathId: "asc" }, { order: "asc" }],
  })

  for (const concept of allConcepts) {
    console.log(`  Generating lesson for: ${concept.title}`)

    let content: LessonContent | null = null

    // Try Gemini generation
    if (apiKey) {
      console.log(`    → Calling Gemini 3.5 Flash...`)
      content = await generateLessonContent(concept.title, concept.path.title, concept.slug)
      if (content) {
        console.log(`    ✓ Gemini content generated`)
      } else {
        console.log(`    → Falling back to placeholder content`)
        content = generatePlaceholderContent(concept.title, concept.path.title)
      }
    } else {
      console.log(`    → No Gemini API key, using placeholder content`)
      content = generatePlaceholderContent(concept.title, concept.path.title)
    }

    await prisma.lesson.create({
      data: {
        conceptId: concept.id,
        order: concept.order,
        content: content as object,
        quiz: content.quiz as object,
      },
    })
    console.log(`    ✓ Lesson saved`)
  }

  // ── 3. Seed Achievements ──
  console.log("\n  ── Achievements ──")
  for (const achievement of achievementsData) {
    await prisma.achievement.create({
      data: {
        slug: achievement.slug,
        title: achievement.title,
        description: achievement.description,
        iconName: achievement.iconName,
        xpReward: achievement.xpReward,
        criteria: achievement.criteria as object,
        order: achievement.order,
      },
    })
    console.log(`  ✓ Achievement: ${achievement.title}`)
  }

  console.log("\n✅ Seed complete!")
  console.log(`  Paths: ${pathsData.length}`)
  console.log(`  Concepts: ${allConcepts.length}`)
  console.log(`  Lessons: ${allConcepts.length}`)
  console.log(`  Achievements: ${achievementsData.length}`)
}

main()
  .catch((e) => {
    console.error("Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
