import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function AiMessageBubble({ content, timestamp }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="flex items-start gap-2.5"
    >
      <span
        className="relative mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#dbe2ea] bg-[#3559d8] text-[0.9rem] font-semibold text-white shadow-[0_10px_20px_-16px_rgba(53,89,216,0.38)]"
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        D
      </span>
      <div className="max-w-[min(48rem,84%)] px-0 py-0 text-[15px] text-[#253142]">
        <div className="chat-markdown space-y-3 leading-7">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children }) => <p className="leading-7 text-[#253142] [overflow-wrap:anywhere]">{children}</p>,
              strong: ({ children }) => <strong className="font-semibold text-[#152033]">{children}</strong>,
              em: ({ children }) => <em className="italic">{children}</em>,
              h1: ({ children }) => <h1 className="text-[1.18rem] font-semibold tracking-[-0.02em] text-[#152033]">{children}</h1>,
              h2: ({ children }) => <h2 className="text-[1.05rem] font-semibold tracking-[-0.02em] text-[#152033]">{children}</h2>,
              h3: ({ children }) => <h3 className="text-base font-semibold text-[#152033]">{children}</h3>,
              ol: ({ children }) => <ol className="ml-5 list-decimal space-y-2 pl-1 text-[#253142]">{children}</ol>,
              ul: ({ children }) => <ul className="ml-5 list-disc space-y-2 pl-1 text-[#253142]">{children}</ul>,
              li: ({ children }) => <li className="pl-1 marker:text-[#8a97ab]">{children}</li>,
              a: ({ href, children }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[#3559d8] underline decoration-[#bfd0f4] underline-offset-2 transition-colors hover:text-[#2848b8] focus-visible:rounded-sm"
                >
                  {children}
                </a>
              ),
              code: ({ inline, className, children, ...props }) =>
                inline ? (
                  <code
                    {...props}
                    className="rounded-md bg-[#eef3fb] px-1.5 py-0.5 font-mono text-[0.92em] text-[#2c3a4f]"
                  >
                    {children}
                  </code>
                ) : (
                  <code
                    {...props}
                    className={`${className ?? ''} block min-w-full font-mono text-[0.92em] leading-6 text-[#233048]`}
                  >
                    {children}
                  </code>
                ),
              pre: ({ children }) => (
                <pre className="overflow-x-auto rounded-[18px] border border-[#dde5f1] bg-[#f7f9fc] px-4 py-3.5 text-[13px] leading-6 text-[#233048]">
                  {children}
                </pre>
              ),
              table: ({ children }) => (
                <div className="overflow-x-auto rounded-[18px] border border-[#dfe6ef] bg-white">
                  <table className="min-w-full border-collapse text-sm">{children}</table>
                </div>
              ),
              thead: ({ children }) => <thead className="bg-[#f6f8fb] text-[#425066]">{children}</thead>,
              th: ({ children }) => <th className="border-b border-[#e5ebf2] px-3 py-2 text-left font-semibold">{children}</th>,
              td: ({ children }) => <td className="border-b border-[#edf1f6] px-3 py-2 align-top text-[#314055]">{children}</td>,
              hr: () => <hr className="border-0 border-t border-[#e6ebf2]" />,
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-[#c9d7f0] pl-4 italic text-[#5a687a]">
                  {children}
                </blockquote>
              ),
            }}
          >
            {content}
          </ReactMarkdown>
        </div>
        <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#95a0b0]">{timestamp}</p>
      </div>
    </motion.div>
  )
}
