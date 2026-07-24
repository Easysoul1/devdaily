"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { AppShell } from "@/components/ui/AppShell";
import { pathHex } from "@/lib/theme";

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
}

interface KGData {
  nodes: {
    id: string;
    label: string;
    path: string;
    pathName: string;
    pathColor: string;
    completed: boolean;
    connections: string[];
  }[];
  edges: { from: string; to: string }[];
  paths: { id: string; slug: string; title: string; color: string }[];
}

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
    { id: "all", name: "All paths" },
    ...(kgData?.paths.map((p) => ({ id: p.slug, name: p.title })) ?? []),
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
  const masteredCount = nodes.filter((n) => n.completed).length;

  const counter = (
    <span className="tnum hidden items-center gap-1.5 rounded-full border border-[var(--color-line)] bg-[var(--color-surface-2)] px-3 py-1.5 text-sm sm:inline-flex">
      <span className="font-semibold text-[var(--color-signal-hi)]">{masteredCount}</span>
      <span className="text-[var(--color-ink-mut)]">/ {nodes.length} mastered</span>
    </span>
  );

  return (
    <AppShell title="Knowledge graph" action={counter}>
      <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col md:min-h-[calc(100dvh-4rem)]">
        {/* Filter row */}
        <div className="border-b border-[var(--color-line)] px-4 py-4 sm:px-8">
          <div className="mx-auto flex max-w-5xl gap-2 overflow-x-auto pb-1">
            {filters.map((f) => {
              const active = activeFilter === f.id;
              const c = f.id === "all" ? "var(--color-signal)" : pathHex(f.id);
              return (
                <button
                  key={f.id}
                  onClick={() => {
                    setActiveFilter(f.id);
                    setSelectedNode(null);
                  }}
                  className="shrink-0 rounded-lg border px-4 py-1.5 text-xs font-medium transition-colors"
                  style={
                    active
                      ? {
                          color: c,
                          borderColor: `color-mix(in oklab, ${c} 40%, transparent)`,
                          background: `color-mix(in oklab, ${c} 12%, transparent)`,
                        }
                      : undefined
                  }
                >
                  <span className={active ? "" : "text-[var(--color-ink-mut)]"}>{f.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Graph canvas */}
        <div ref={containerRef} className="dotgrid relative flex-1">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 text-[var(--color-ink-mut)]">
                <span className="pulse-dot h-3 w-3 rounded-full bg-[var(--color-signal)]" />
                <span className="text-sm">Mapping your concepts…</span>
              </div>
            </div>
          ) : (
            <svg ref={svgRef} width="100%" height="100%" className="h-full w-full" style={{ minHeight: 400 }}>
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
                    stroke={isActive ? "#bef264" : "#313641"}
                    strokeWidth={isActive ? 2 : 1}
                    opacity={isActive ? 0.7 : 0.35}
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
                  const c = pathHex(node.path);
                  return (
                    <g
                      key={node.id}
                      onMouseEnter={() => setHoveredNode(node.id)}
                      onMouseLeave={() => setHoveredNode(null)}
                      onClick={() => setSelectedNode(node.id === selectedNode ? null : node.id)}
                      className="cursor-pointer"
                      style={{ filter: isHovered || isSelected ? "url(#glow)" : undefined }}
                    >
                      {isSelected && <circle cx={node.x} cy={node.y} r={36} fill={c} opacity={0.12} />}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={radius}
                        fill={node.completed ? c : "#16181e"}
                        stroke={c}
                        strokeWidth={isHovered ? 2.5 : 1.5}
                        opacity={node.completed ? 1 : 0.7}
                        className="transition-all duration-200"
                      />
                      {node.completed && (
                        <text
                          x={node.x}
                          y={node.y + 1}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#0a0b0d"
                          fontSize={11}
                          fontWeight="bold"
                        >
                          ✓
                        </text>
                      )}
                      <text
                        x={node.x}
                        y={node.y + radius + 14}
                        textAnchor="middle"
                        fill={isHovered ? "#f4f4f2" : "#7b7e87"}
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
          )}

          {!loading && nodes.filter((n) => visibleNodeIds.has(n.id)).length === 0 && nodes.length > 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <p className="text-sm text-[var(--color-ink-faint)]">No concepts match this filter.</p>
            </div>
          )}
        </div>

        {/* Selected detail dock */}
        <AnimatePresence>
          {selectedData && (
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              className="border-t border-[var(--color-line)] bg-[var(--color-surface)] px-4 py-4 sm:px-8"
            >
              <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold"
                    style={{
                      background: `color-mix(in oklab, ${pathHex(selectedData.path)} 18%, transparent)`,
                      color: pathHex(selectedData.path),
                    }}
                  >
                    {selectedData.label[0]}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[var(--color-ink)]">
                      {selectedData.label}
                    </div>
                    <div className="text-xs text-[var(--color-ink-mut)]">
                      {selectedData.pathName} · {selectedData.completed ? "Completed" : "Not yet started"}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden text-xs text-[var(--color-ink-mut)] sm:inline">
                    {selectedData.connections.length > 0
                      ? `Connects to ${selectedData.connections.length} concept${
                          selectedData.connections.length > 1 ? "s" : ""
                        }`
                      : "End of path"}
                  </span>
                  <button
                    onClick={() => setSelectedNode(null)}
                    aria-label="Close detail"
                    className="rounded-lg p-1.5 text-[var(--color-ink-mut)] transition-colors hover:bg-[var(--color-surface-2)] hover:text-[var(--color-ink)]"
                  >
                    <X className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}