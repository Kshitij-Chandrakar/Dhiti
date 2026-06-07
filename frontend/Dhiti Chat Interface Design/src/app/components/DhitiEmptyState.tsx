const suggestedPrompts = [
  { icon: "📄", text: "Summarize this document" },
  { icon: "⚖️", text: "Find the key obligations" },
  { icon: "🔍", text: "What does this section mean?" },
  { icon: "📅", text: "Extract important dates" },
];

interface DhitiEmptyStateProps {
  onPrompt: (text: string) => void;
}

export function DhitiEmptyState({ onPrompt }: DhitiEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-4 pb-8">
      {/* D avatar */}
      <div
        className="flex items-center justify-center rounded-full mb-5"
        style={{
          width: "52px",
          height: "52px",
          background: "var(--dhiti-cobalt)",
          color: "#fff",
          fontSize: "22px",
          fontWeight: 600,
          fontFamily: "'Playfair Display', Georgia, serif",
          boxShadow: "0 2px 12px rgba(63,99,216,0.25)",
        }}
      >
        D
      </div>

      <h2
        className="text-center mb-2"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontWeight: 600,
          fontSize: "22px",
          color: "var(--dhiti-charcoal)",
          letterSpacing: "-0.02em",
          lineHeight: 1.3,
        }}
      >
        Ask Dhiti anything from your documents.
      </h2>

      <p
        className="text-center mb-8"
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "14px",
          color: "var(--muted-foreground)",
          maxWidth: "400px",
          lineHeight: 1.6,
        }}
      >
        Upload a document, enable Document Mode, and get grounded answers with
        clear evidence.
      </p>

      {/* Suggested prompts */}
      <div className="grid grid-cols-2 gap-2.5" style={{ maxWidth: "520px", width: "100%" }}>
        {suggestedPrompts.map((p) => (
          <button
            key={p.text}
            onClick={() => onPrompt(p.text)}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all"
            style={{
              background: "#FFFFFF",
              border: "1px solid var(--border)",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor =
                "rgba(63,99,216,0.3)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow =
                "0 1px 6px rgba(63,99,216,0.1)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow =
                "0 1px 3px rgba(0,0,0,0.04)";
            }}
          >
            <span style={{ fontSize: "16px" }}>{p.icon}</span>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "13.5px",
                color: "#374151",
                fontWeight: 500,
                lineHeight: 1.4,
              }}
            >
              {p.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
