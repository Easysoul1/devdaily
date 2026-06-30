"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  Share2,
  Settings,
  GraduationCap,
  Loader2,
} from "lucide-react";

interface GraphNode {
  id: string;
  label: string;
  path: string;
  pathName: string;
  pathColor: string;
  completed: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  connections: string[];
}

interface FilterOption {
  id: string;
  name: string;
  color: string;
}

interface KGData {
  nodes: { id: string; label: string; path: string; pathName: string; pathColor: string; completed: boolean; connections: string[] }[];
  edges: { from: string; to: string }[];
  paths: { id: string; slug: string; title: string; color: string }[];
}

const navItems = [
  { label: "Dashboard",       icon: LayoutDashboard, href: "/dashboard",       active: false },
  { label: "Today's Lesson",  icon: BookOpen, href: "/lesson",          active: false },
  { label: "Progress",        icon: TrendingUp, href: "/progress",        active: false },
  { label: "Knowledge Graph", icon: Share2, href: "/knowledge-graph", active: true },
  { label: "Settings",        icon: Settings, href: "/settings",        active: false },
];



function initNodes(rawNodes: KGData["nodes"], width: number, height: number): GraphNode[] {
  const centerX = width / 2;
  const centerY = height / 2;
  return rawNodes.map((n) => ({
    ...n,
    x: centerX + (Math.random() - 0.5) * width * 0.5,
    y: centerY + (Math.random() - 0.5) * height * 0.5,
    vx: 0,
    vy: 0,
  }));
}

export default function KnowledgeGraphPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [kgData, setKgData] = useState<KGData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const animRef = useRef<number>(0);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [svgSize, setSvgSize] = useState({ width: 800, height: 500 });

  useEffect(() => {
    fetch("/api/knowledge-graph")
      .then((r) => r.json())
      .then((data: KGData) => {
        setKgData(data);
        const initialNodes = initNodes(data.nodes, svgSize.width, svgSize.height);
        setNodes(initialNodes);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [svgSize.width, svgSize.height]);

  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        setSvgSize({ width: Math.max(width, 400), height: Math.max(height, 400) });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const simulate = useCallback(() => {
    setNodes((prev) => {
      const newNodes = prev.map((n) => ({ ...n }));
      newNodes.forEach((a) => {
        newNodes.forEach((b) => {
          if (a.id === b.id) return;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 8000 / (dist * dist);
          a.vx += (dx / dist) * force;
          a.vy += (dy / dist) * force;
        });

        newNodes.forEach((b) => {
          if (!a.connections.includes(b.id)) return;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          a.vx += dx * 0.005;
          a.vy += dy * 0.005;
        });

        a.vx += (svgSize.width / 2 - a.x) * 0.01;
        a.vy += (svgSize.height / 2 - a.y) * 0.01;
        a.vx *= 0.85;
        a.vy *= 0.85;
        a.x += a.vx;
        a.y += a.vy;
      });
      return newNodes;
    });
  }, [svgSize]);

  useEffect(() => {
    let running = true;
    const tick = () => {
      if (!running) return;
      simulate();
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(animRef.current);
    };
  }, [simulate]);

  const filters: FilterOption[] = [
    { id: "all", name: "All Paths", color: "#6366F1" },
    ...(kgData?.paths.map((p) => ({
      id: p.slug,
      name: p.title,
      color: p.color,
    })) ?? []),
  ];

  const visibleNodeIds = new Set(
    activeFilter === "all"
      ? nodes.map((n) => n.id)
      : nodes.filter((n) => n.path === activeFilter).map((n) => n.id)
  );

  const visibleEdges = nodes.flatMap((a) =>
    a.connections
      .filter((cid) => visibleNodeIds.has(a.id) && visibleNodeIds.has(cid))
      .map((cid) => ({ from: a.id, to: cid }))
  );

  const selectedData = selectedNode ? nodes.find((n) => n.id === selectedNode) : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090e] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#6366F1] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090e] flex">
      <motion.aside
        className="hidden md:flex flex-col bg-[#0f1117]/80 backdrop-blur-sm border-r border-[#1e2030]"
        animate={{ width: sidebarOpen ? 240 : 72 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
      >
        <div className="flex items-center justify-between p-4 h-16 border-b border-[#1e2030]">
          <Link href="/" className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 min-w-[32px] rounded-lg bg-gradient-to-br from-[#6366F1] to-[#818cf8] flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  className="text-lg font-bold text-[#f1f5f9] whitespace-nowrap"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                >
                  Dev<span className="text-[#6366F1]">Daily</span>
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-[#1e2030] text-[#64748b] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                item.active
                  ? "bg-gradient-to-r from-[#6366F1]/20 to-transparent text-[#818cf8] border border-[#6366F1]/20"
                  : "text-[#64748b] hover:text-[#e2e8f0] hover:bg-[#1e2030]/50"
              }`}
            >
              <item.icon className={`w-4 h-4 ${item.active ? "text-[#818cf8]" : "text-[#475569]"}`} />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-[#1e2030]">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6366F1] to-[#4f46e5] flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-500/20">
              U
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="overflow-hidden">
                  <div className="text-sm font-medium text-[#e2e8f0]">Learner</div>
                  <div className="text-xs text-[#64748b]">Knowledge Graph</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>

      <div className="md:hidden fixed top-0 left-0 right-0 bg-[#0f1117]/90 backdrop-blur-md border-b border-[#1e2030] z-40 px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#818cf8] flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <GraduationCap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-base font-bold text-[#f1f5f9]">Dev<span className="text-[#6366F1]">Daily</span></span>
        </Link>
        <span className="text-xs text-[#64748b]">{nodes.filter((n) => n.completed).length}/{nodes.length} mastered</span>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden pt-14 md:pt-0">
        <div className="px-4 sm:px-8 py-4 sm:py-6 border-b border-[#1e2030]">
          <div className="max-w-5xl mx-auto">
            <motion.div
              className="md:flex items-center justify-between mb-4 hidden"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div>
                <h1 className="text-2xl font-bold text-[#f1f5f9] tracking-tight">Knowledge Graph</h1>
                <p className="text-[#64748b] text-sm mt-1">Explore how concepts connect across learning paths.</p>
              </div>
              <div className="text-xs text-[#64748b] bg-[#11131a] px-3 py-1.5 rounded-full border border-[#1e2030]">
                <span className="text-[#818cf8] font-semibold">{nodes.filter((n) => n.completed).length}</span> / {nodes.length} concepts mastered
              </div>
            </motion.div>

            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => { setActiveFilter(f.id); setSelectedNode(null); }}
                  className={`shrink-0 px-4 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                    activeFilter === f.id
                      ? "bg-[#6366F1]/20 text-[#818cf8] border-[#6366F1]/40"
                      : "bg-[#11131a] text-[#64748b] border-[#1e2030] hover:border-[#6366F1]/20"
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div ref={containerRef} className="flex-1 relative">
          <svg
            ref={svgRef}
            width="100%"
            height="100%"
            className="w-full h-full"
            style={{ minHeight: 400 }}
          >
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {visibleEdges.map((edge) => {
              const from = nodes.find((n) => n.id === edge.from);
              const to = nodes.find((n) => n.id === edge.to);
              if (!from || !to) return null;
              const isActive = hoveredNode === edge.from || hoveredNode === edge.to;
              return (
                <line
                  key={`${edge.from}-${edge.to}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isActive ? "#6366F1" : "#1e2030"}
                  strokeWidth={isActive ? 2 : 1}
                  opacity={isActive ? 0.6 : 0.3}
                  className="transition-all duration-300"
                />
              );
            })}

            {nodes
              .filter((n) => visibleNodeIds.has(n.id))
              .map((node) => {
                const isHovered = hoveredNode === node.id;
                const isSelected = selectedNode === node.id;
                const radius = isHovered || isSelected ? 28 : 22;
                return (
                  <g
                    key={node.id}
                    onMouseEnter={() => setHoveredNode(node.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={() => setSelectedNode(node.id === selectedNode ? null : node.id)}
                    className="cursor-pointer"
                    style={{ filter: isHovered || isSelected ? "url(#glow)" : undefined }}
                  >
                    {isSelected && (
                      <circle cx={node.x} cy={node.y} r={36} fill={node.pathColor} opacity={0.1} />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={radius}
                      fill={node.completed ? node.pathColor : "#161a25"}
                      stroke={node.pathColor}
                      strokeWidth={isHovered ? 2.5 : 1.5}
                      opacity={node.completed ? 1 : 0.7}
                      className="transition-all duration-200"
                    />
                    {node.completed && (
                      <text x={node.x} y={node.y + 1} textAnchor="middle" dominantBaseline="central" fill="white" fontSize={10} fontWeight="bold">
                        ✓
                      </text>
                    )}
                    <text
                      x={node.x}
                      y={node.y + radius + 14}
                      textAnchor="middle"
                      fill={isHovered ? "#e2e8f0" : "#94a3b8"}
                      fontSize={10}
                      fontWeight={isHovered ? 600 : 400}
                      className="transition-all duration-200"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
          </svg>

          {nodes.filter((n) => visibleNodeIds.has(n.id)).length === 0 && nodes.length > 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <p className="text-sm text-[#475569]">No concepts match this filter.</p>
            </div>
          )}
        </div>

        <AnimatePresence>
          {selectedData && (
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              className="border-t border-[#1e2030] bg-[#0f1117] px-4 sm:px-8 py-4"
            >
              <div className="max-w-5xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white"
                    style={{ background: selectedData.pathColor }}
                  >
                    {selectedData.label[0]}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#f1f5f9]">{selectedData.label}</div>
                    <div className="text-xs text-[#64748b]">
                      {selectedData.pathName} Path &middot;{" "}
                      {selectedData.completed ? "✓ Completed" : "Not yet started"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#64748b]">
                    {selectedData.connections.length > 0
                      ? `Connects to ${selectedData.connections.length} concept${selectedData.connections.length > 1 ? "s" : ""}`
                      : "End of path"}
                  </span>
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="p-1.5 rounded-lg hover:bg-[#1e2030] text-[#64748b] transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
