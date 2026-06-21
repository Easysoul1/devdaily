import { Code2, Server, Cloud, Layers } from "lucide-react";

export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

export const learningPaths = [
  {
    id: "frontend",
    title: "Frontend",
    description: "Master browser internals, React, rendering, and modern frontend systems.",
    color: "#2563EB",
    topics: [
      "Internet Fundamentals",
      "Browser Architecture",
      "HTML & CSS",
      "DOM & Event Loop",
      "Rendering",
      "React Fundamentals",
      "State Management",
      "Virtual DOM & Reconciliation",
      "Performance & Accessibility",
    ],
    icon: Code2,
  },
  {
    id: "backend",
    title: "Backend",
    description: "Build production-grade backends with APIs, databases, caching, and distributed systems.",
    color: "#059669",
    topics: [
      "HTTP & REST APIs",
      "Auth & Authorization",
      "Sessions & JWT",
      "Databases & SQL",
      "Indexing & Caching",
      "Queues",
      "Event-Driven Architecture",
      "Distributed Systems",
      "Microservices",
    ],
    icon: Server,
  },
  {
    id: "devops",
    title: "DevOps",
    description: "Learn containers, orchestration, CI/CD, cloud infrastructure and reliability.",
    color: "#D97706",
    topics: [
      "Linux & Networking",
      "DNS & Containers",
      "Docker & Kubernetes",
      "CI/CD",
      "Monitoring & Logging",
      "Cloud Computing",
      "Scaling",
      "Reliability",
    ],
    icon: Cloud,
  },
  {
    id: "system-design",
    title: "System Design",
    description: "Architect scalable systems with load balancing, sharding, queues, and high availability.",
    color: "#7C3AED",
    topics: [
      "Scalability",
      "Load Balancing",
      "Databases & Caching",
      "Replication & Sharding",
      "Message Queues",
      "High Availability",
      "Microservices Architecture",
      "Distributed Patterns",
    ],
    icon: Layers,
  },
];

export const lessonSections = [
  { id: "problem", title: "The Problem", description: "Why this concept exists" },
  { id: "concept", title: "The Concept", description: "Simple explanation with analogies" },
  { id: "internals", title: "How It Works", description: "Behind-the-scenes flow" },
  { id: "production", title: "In Production", description: "How real companies use it" },
  { id: "mistakes", title: "Common Mistakes", description: "What to avoid" },
  { id: "interview", title: "Interview Q&A", description: "Common questions" },
  { id: "quiz", title: "Quick Quiz", description: "5 questions to retain knowledge" },
  { id: "summary", title: "One Minute Summary", description: "The key takeaway" },
];
