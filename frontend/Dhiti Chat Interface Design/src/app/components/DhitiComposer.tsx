import { useState, useRef } from "react";
import { Paperclip, Send, Mic, FileText, X } from "lucide-react";

interface DhitiComposerProps {
  onSend: (text: string) => void;
  documentMode: boolean;
  onToggleDocumentMode: () => void;
  attachedDoc: string | null;
  onClearDoc: () => void;
}

export function DhitiComposer({
  onSend,
  documentMode,
  onToggleDocumentMode,
  attachedDoc,
  onClearDoc,
}: DhitiComposerProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (!value.trim()) return;
    onSend(value.trim());
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  };

  return (
    <div
      className="w-full flex flex-col items-center px-4 pb-4 pt-2"
      style={{ background: "var(--background)" }}
    >
      <div
        className="w-full flex flex-col rounded-2xl"
        style={{
          maxWidth: "800px",
          background: "#FFFFFF",
          border: "1px solid var(--border)",
          boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
        }}
      >
        {/* Attached doc chip */}
        {attachedDoc && (
          <div className="flex items-center gap-2 px-4 pt-3 pb-1">
            <div
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1"
              style={{
                background: "var(--dhiti-cobalt-light)",
                border: "1px solid rgba(63,99,216,0.2)",
              }}
            >
              <FileText
                size={12}
                style={{ color: "var(--dhiti-cobalt)", flexShrink: 0 }}
              />
              <span
                style={{
                  fontSize: "12px",
                  color: "var(--dhiti-cobalt)",
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 500,
                }}
              >
                {attachedDoc}
              </span>
              <button
                onClick={onClearDoc}
                className="ml-0.5"
                style={{ color: "var(--dhiti-cobalt)", opacity: 0.7 }}
              >
                <X size={11} />
              </button>
            </div>
          </div>
        )}

        {/* Textarea row */}
        <div className="flex items-end gap-2 px-3 py-2.5">
          {/* Attach */}
          <button
            className="flex items-center justify-center rounded-lg transition-colors mb-0.5"
            style={{
              width: "32px",
              height: "32px",
              color: "var(--muted-foreground)",
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "var(--muted)";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--foreground)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "transparent";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--muted-foreground)";
            }}
          >
            <Paperclip size={16} />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Ask Dhiti about your documents…"
            className="flex-1 resize-none bg-transparent outline-none"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "14.5px",
              color: "var(--foreground)",
              lineHeight: "1.55",
              minHeight: "24px",
              maxHeight: "160px",
              scrollbarWidth: "none",
            }}
          />

          {/* Right controls */}
          <div className="flex items-center gap-1 mb-0.5">
            {/* Document mode toggle */}
            <button
              onClick={onToggleDocumentMode}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-all"
              style={{
                background: documentMode ? "var(--dhiti-cobalt-light)" : "transparent",
                border: documentMode
                  ? "1px solid rgba(63,99,216,0.25)"
                  : "1px solid var(--border)",
                color: documentMode ? "var(--dhiti-cobalt)" : "var(--muted-foreground)",
              }}
            >
              <FileText size={13} />
              <span
                style={{
                  fontSize: "11.5px",
                  fontWeight: 500,
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                Doc
              </span>
            </button>

            {/* Mic */}
            <button
              className="flex items-center justify-center rounded-lg transition-colors"
              style={{
                width: "32px",
                height: "32px",
                color: "var(--muted-foreground)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "var(--muted)";
                (e.currentTarget as HTMLButtonElement).style.color = "var(--foreground)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                (e.currentTarget as HTMLButtonElement).style.color = "var(--muted-foreground)";
              }}
            >
              <Mic size={15} />
            </button>

            {/* Send */}
            <button
              onClick={handleSend}
              disabled={!value.trim()}
              className="flex items-center justify-center rounded-lg transition-all"
              style={{
                width: "32px",
                height: "32px",
                background: value.trim() ? "var(--dhiti-cobalt)" : "var(--muted)",
                color: value.trim() ? "#fff" : "var(--muted-foreground)",
                cursor: value.trim() ? "pointer" : "default",
              }}
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>

      <p
        className="mt-2"
        style={{
          fontSize: "11px",
          color: "var(--muted-foreground)",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        Dhiti grounds answers in your documents. Always verify important details.
      </p>
    </div>
  );
}
