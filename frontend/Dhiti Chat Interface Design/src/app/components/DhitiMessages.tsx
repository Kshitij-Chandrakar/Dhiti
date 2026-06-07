import { FileText } from "lucide-react";

export interface EvidenceChip {
  label: string;
  section: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  evidence?: EvidenceChip[];
}

function UserMessage({ content }: { content: string }) {
  return (
    <div className="flex justify-end mb-5">
      <div
        className="max-w-lg rounded-2xl px-4 py-2.5"
        style={{
          background: "var(--dhiti-cobalt-light)",
          border: "1px solid rgba(63,99,216,0.15)",
          fontSize: "14.5px",
          color: "var(--foreground)",
          fontFamily: "'Inter', sans-serif",
          lineHeight: "1.6",
        }}
      >
        {content}
      </div>
    </div>
  );
}

function AssistantMessage({
  content,
  evidence,
}: {
  content: string;
  evidence?: EvidenceChip[];
}) {
  return (
    <div className="flex gap-3 mb-6">
      {/* D avatar */}
      <div
        className="flex items-center justify-center rounded-full flex-shrink-0 mt-0.5"
        style={{
          width: "28px",
          height: "28px",
          background: "var(--dhiti-cobalt)",
          color: "#fff",
          fontSize: "12px",
          fontWeight: 600,
          fontFamily: "'Playfair Display', Georgia, serif",
        }}
      >
        D
      </div>

      <div className="flex-1 min-w-0">
        <div
          style={{
            fontSize: "14.5px",
            color: "var(--foreground)",
            fontFamily: "'Inter', sans-serif",
            lineHeight: "1.7",
          }}
        >
          {content}
        </div>

        {evidence && evidence.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {evidence.map((chip, i) => (
              <button
                key={i}
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-all"
                style={{
                  background: "var(--dhiti-cobalt-light)",
                  border: "1px solid rgba(63,99,216,0.2)",
                  color: "var(--dhiti-cobalt)",
                  fontSize: "12px",
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 500,
                  cursor: "pointer",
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
                <FileText size={11} strokeWidth={2} />
                <span>{chip.label}</span>
                <span style={{ opacity: 0.6 }}>· {chip.section}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DhitiMessages({ messages }: { messages: Message[] }) {
  return (
    <div className="flex flex-col">
      {messages.map((msg) =>
        msg.role === "user" ? (
          <UserMessage key={msg.id} content={msg.content} />
        ) : (
          <AssistantMessage
            key={msg.id}
            content={msg.content}
            evidence={msg.evidence}
          />
        )
      )}
    </div>
  );
}
