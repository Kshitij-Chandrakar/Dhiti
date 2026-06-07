import { useState } from "react";
import {
  Plus,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  FileText,
} from "lucide-react";

interface Conversation {
  id: string;
  title: string;
  date: string;
  active?: boolean;
}

const recentConversations: Conversation[] = [
  { id: "1", title: "Vendor Agreement Analysis", date: "Today", active: true },
  { id: "2", title: "Security Policy Review", date: "Today" },
  { id: "3", title: "NDA Key Obligations", date: "Yesterday" },
  { id: "4", title: "Q3 Procurement Terms", date: "Yesterday" },
  { id: "5", title: "Employment Contract Summary", date: "Jun 4" },
  { id: "6", title: "Data Processing Agreement", date: "Jun 3" },
  { id: "7", title: "SLA Compliance Check", date: "Jun 2" },
];

interface DhitiSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function DhitiSidebar({ collapsed, onToggleCollapse }: DhitiSidebarProps) {
  const [activeId, setActiveId] = useState("1");

  const grouped = {
    Today: recentConversations.filter((c) => c.date === "Today"),
    Yesterday: recentConversations.filter((c) => c.date === "Yesterday"),
    Earlier: recentConversations.filter(
      (c) => c.date !== "Today" && c.date !== "Yesterday"
    ),
  };

  return (
    <aside
      className="flex flex-col h-full transition-all duration-200"
      style={{
        width: collapsed ? "56px" : "256px",
        minWidth: collapsed ? "56px" : "256px",
        background: "var(--sidebar)",
        borderRight: "1px solid var(--sidebar-border)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 py-4"
        style={{ borderBottom: collapsed ? "none" : "none" }}
      >
        {!collapsed && (
          <div className="flex items-center gap-2 select-none">
            {/* Wordmark */}
            <span
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 600,
                fontSize: "19px",
                color: "var(--dhiti-charcoal)",
                letterSpacing: "-0.02em",
                lineHeight: 1,
              }}
            >
              Dhiti
            </span>
            {/* Cobalt underline accent */}
            <span
              style={{
                display: "inline-block",
                width: "18px",
                height: "2px",
                background: "var(--dhiti-cobalt)",
                borderRadius: "1px",
                marginBottom: "1px",
              }}
            />
          </div>
        )}
        {collapsed && (
          <div className="w-full flex justify-center">
            <span
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 600,
                fontSize: "17px",
                color: "var(--dhiti-charcoal)",
              }}
            >
              D
            </span>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="flex items-center justify-center rounded-md transition-colors"
          style={{
            width: "28px",
            height: "28px",
            color: "var(--muted-foreground)",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "var(--border)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "transparent";
          }}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      {/* New Chat */}
      <div className="px-2 py-2">
        <button
          className="flex items-center gap-2 w-full rounded-lg transition-all"
          style={{
            background: "var(--dhiti-cobalt)",
            color: "#fff",
            padding: collapsed ? "8px" : "8px 12px",
            justifyContent: collapsed ? "center" : "flex-start",
            fontSize: "13.5px",
            fontWeight: 500,
            fontFamily: "'Inter', sans-serif",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "#3558c4";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "var(--dhiti-cobalt)";
          }}
        >
          <Plus size={15} strokeWidth={2.2} />
          {!collapsed && <span>New chat</span>}
        </button>
      </div>

      {/* Conversations */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto px-2 py-1" style={{ scrollbarWidth: "none" }}>
          {Object.entries(grouped).map(([group, convos]) =>
            convos.length === 0 ? null : (
              <div key={group} className="mb-3">
                <div
                  className="px-2 mb-1"
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 600,
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    color: "var(--muted-foreground)",
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  {group}
                </div>
                {convos.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setActiveId(c.id)}
                    className="w-full flex items-center gap-2 rounded-lg px-2 py-2 text-left transition-all group"
                    style={{
                      background:
                        activeId === c.id ? "var(--dhiti-cobalt-light)" : "transparent",
                      borderLeft:
                        activeId === c.id
                          ? "2px solid var(--dhiti-cobalt)"
                          : "2px solid transparent",
                    }}
                    onMouseEnter={(e) => {
                      if (activeId !== c.id) {
                        (e.currentTarget as HTMLButtonElement).style.background =
                          "rgba(0,0,0,0.04)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activeId !== c.id) {
                        (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                      }
                    }}
                  >
                    <MessageSquare
                      size={13}
                      style={{
                        color: activeId === c.id ? "var(--dhiti-cobalt)" : "var(--muted-foreground)",
                        flexShrink: 0,
                      }}
                    />
                    <span
                      className="truncate flex-1"
                      style={{
                        fontSize: "13px",
                        color: activeId === c.id ? "var(--dhiti-charcoal)" : "#374151",
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: activeId === c.id ? 500 : 400,
                      }}
                    >
                      {c.title}
                    </span>
                  </button>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {collapsed && <div className="flex-1" />}

      {/* User pill */}
      <div
        className="px-2 py-3"
        style={{ borderTop: "1px solid var(--sidebar-border)" }}
      >
        {collapsed ? (
          <div className="flex justify-center">
            <div
              className="flex items-center justify-center rounded-full"
              style={{
                width: "30px",
                height: "30px",
                background: "var(--dhiti-cobalt)",
                color: "#fff",
                fontSize: "12px",
                fontWeight: 600,
                fontFamily: "'Inter', sans-serif",
                flexShrink: 0,
              }}
            >
              A
            </div>
          </div>
        ) : (
          <div
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 cursor-pointer transition-colors"
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = "rgba(0,0,0,0.04)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = "transparent";
            }}
          >
            <div
              className="flex items-center justify-center rounded-full"
              style={{
                width: "28px",
                height: "28px",
                background: "var(--dhiti-cobalt)",
                color: "#fff",
                fontSize: "11px",
                fontWeight: 600,
                fontFamily: "'Inter', sans-serif",
                flexShrink: 0,
              }}
            >
              A
            </div>
            <div className="flex-1 min-w-0">
              <div
                className="truncate"
                style={{
                  fontSize: "12.5px",
                  fontWeight: 500,
                  color: "var(--foreground)",
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                arjun@dhiti.ai
              </div>
            </div>
            <button
              className="flex items-center justify-center rounded-md transition-colors"
              style={{
                width: "22px",
                height: "22px",
                color: "var(--muted-foreground)",
                flexShrink: 0,
              }}
            >
              <MoreHorizontal size={13} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
