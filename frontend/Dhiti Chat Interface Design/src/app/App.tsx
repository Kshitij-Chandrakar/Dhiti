import { useState, useRef, useEffect } from "react";
import { FileText, ChevronDown } from "lucide-react";
import { DhitiSidebar } from "./components/DhitiSidebar";
import { DhitiComposer } from "./components/DhitiComposer";
import { DhitiEmptyState } from "./components/DhitiEmptyState";
import { DhitiMessages, Message, EvidenceChip } from "./components/DhitiMessages";

{/* MARKER-MAKE-KIT-INVOKED */}
{/* MARKER-MAKE-KIT-DISCOVERY-READ */}

const INITIAL_MESSAGES: Message[] = [
  {
    id: "u1",
    role: "user",
    content: "Can you summarize the uploaded document?",
  },
  {
    id: "a1",
    role: "assistant",
    content:
      "Here's a concise summary of the document. The agreement focuses on vendor obligations, delivery expectations, and security requirements. The vendor is responsible for timely delivery per the agreed schedule in Section 4.2, and must comply with all data security standards outlined in the Security Policy addendum. Penalties for non-compliance are defined in Section 7, and the governing jurisdiction is specified as New York.",
    evidence: [
      { label: "Vendor Agreement", section: "Section 4.2" },
      { label: "Security Policy", section: "Section 2.4" },
    ],
  },
  {
    id: "u2",
    role: "user",
    content: "What are the key security obligations for the vendor?",
  },
  {
    id: "a2",
    role: "assistant",
    content:
      "The vendor must adhere to several security obligations under the agreement. These include maintaining ISO 27001-compliant data handling practices, encrypting all data in transit and at rest using AES-256, reporting any data breach within 72 hours of discovery, and submitting to annual third-party security audits. Personnel with access to client data must complete security awareness training annually.",
    evidence: [
      { label: "Security Policy", section: "Section 2.1" },
      { label: "Security Policy", section: "Section 3.4" },
      { label: "Vendor Agreement", section: "Section 9.2" },
    ],
  },
];

type View = "empty" | "conversation";

export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [view, setView] = useState<View>("empty");
  const [messages, setMessages] = useState<Message[]>([]);
  const [documentMode, setDocumentMode] = useState(false);
  const [attachedDoc, setAttachedDoc] = useState<string | null>("Vendor_Agreement_v3.pdf");
  const [showDocMenu, setShowDocMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (text: string) => {
    const userMsg: Message = {
      id: `u${Date.now()}`,
      role: "user",
      content: text,
    };

    if (view === "empty") {
      setView("conversation");
      setMessages([...INITIAL_MESSAGES, userMsg]);
    } else {
      setMessages((prev) => [...prev, userMsg]);
      // Simulate assistant reply
      setTimeout(() => {
        const assistantMsg: Message = {
          id: `a${Date.now()}`,
          role: "assistant",
          content:
            "Based on the uploaded document, I can see this relates to the agreement terms. The document specifies this in detail under the relevant sections. Let me know if you'd like me to explore any aspect further.",
          evidence: [{ label: "Vendor Agreement", section: "Section 4.2" }],
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }, 900);
    }
  };

  const handlePrompt = (text: string) => {
    setView("conversation");
    setMessages(INITIAL_MESSAGES);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `u${Date.now()}`,
          role: "user",
          content: text,
        },
      ]);
    }, 100);
  };

  const handleLoadConversation = () => {
    setView("conversation");
    setMessages(INITIAL_MESSAGES);
  };

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: "var(--background)", fontFamily: "'Inter', sans-serif" }}
    >
      {/* Sidebar */}
      <DhitiSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      {/* Main area */}
      <main className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">
        {/* Slim top header */}
        <header
          className="flex items-center justify-between px-5"
          style={{
            height: "50px",
            borderBottom: "1px solid var(--border)",
            background: "var(--background)",
            flexShrink: 0,
          }}
        >
          {/* Left: doc chip if attached */}
          <div className="flex items-center gap-2">
            {attachedDoc && (
              <button
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-all"
                style={{
                  background: "var(--dhiti-cobalt-light)",
                  border: "1px solid rgba(63,99,216,0.18)",
                  color: "var(--dhiti-cobalt)",
                  fontSize: "12px",
                  fontWeight: 500,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(63,99,216,0.12)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "var(--dhiti-cobalt-light)";
                }}
              >
                <FileText size={11} />
                <span>{attachedDoc}</span>
              </button>
            )}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Status pill */}
            <div
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1"
              style={{
                background: "rgba(34,197,94,0.1)",
                border: "1px solid rgba(34,197,94,0.2)",
              }}
            >
              <div
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: "#22c55e",
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: "11.5px",
                  fontWeight: 500,
                  color: "#16a34a",
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                Ready
              </span>
            </div>

            {/* Documents button */}
            <button
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors"
              style={{
                border: "1px solid var(--border)",
                background: "transparent",
                color: "#374151",
                fontSize: "12.5px",
                fontWeight: 500,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "var(--muted)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "transparent";
              }}
            >
              <FileText size={13} />
              <span>Documents</span>
            </button>

            {/* Document Mode pill */}
            <button
              onClick={() => setDocumentMode((m) => !m)}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all"
              style={{
                background: documentMode ? "var(--dhiti-cobalt)" : "transparent",
                border: documentMode
                  ? "1px solid var(--dhiti-cobalt)"
                  : "1px solid var(--border)",
                color: documentMode ? "#fff" : "#374151",
                fontSize: "12.5px",
                fontWeight: 500,
              }}
            >
              <span
                style={{
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: documentMode ? "rgba(255,255,255,0.7)" : "var(--muted-foreground)",
                  display: "inline-block",
                  flexShrink: 0,
                }}
              />
              <span>Document Mode</span>
            </button>
          </div>
        </header>

        {/* Scrollable chat area */}
        <div
          className="flex-1 overflow-y-auto"
          style={{ scrollbarWidth: "none" }}
        >
          {view === "empty" ? (
            <DhitiEmptyState onPrompt={handlePrompt} />
          ) : (
            <div
              className="mx-auto px-4 py-8"
              style={{ maxWidth: "800px", width: "100%" }}
            >
              <DhitiMessages messages={messages} />
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Sticky composer */}
        <div
          style={{
            flexShrink: 0,
            background: "var(--background)",
            borderTop: "1px solid var(--border)",
          }}
        >
          <DhitiComposer
            onSend={handleSend}
            documentMode={documentMode}
            onToggleDocumentMode={() => setDocumentMode((m) => !m)}
            attachedDoc={null}
            onClearDoc={() => setAttachedDoc(null)}
          />
        </div>
      </main>
    </div>
  );
}
