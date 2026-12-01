import { motion } from "framer-motion";

function renderAIContent(content) {
  // Remove all asterisks and hashtags — they must NEVER appear in AI messages
  const cleaned = content.replace(/[*#]/g, "");
  const lines = cleaned.split("\n").filter((l) => l.trim());
  return lines.map((line, i) => {
    const trimmed = line.trim();
    const isQuestion = trimmed.includes("?");
    return (
      <p
        key={i}
        className={isQuestion ? "font-bold text-purple-800 mb-1.5 last:mb-0" : "mb-1.5 last:mb-0"}
      >
        {trimmed}
      </p>
    );
  });
}

export default function ChatBubble({ message, onOptionSelect }) {
  const isAI = message.role === "assistant";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`flex gap-3 ${isAI ? "" : "flex-row-reverse"}`}
    >
      {isAI ? (
        <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 shadow-md mt-1">
          <img
            src="/brand/inclusor-chat-avatar.png"
            alt="Inclusor"
            className="w-full h-full object-cover rounded-[10px]"
          />
        </div>
      ) : (
        <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-1">
          <span className="text-muted-foreground text-xs font-bold">Eu</span>
        </div>
      )}

      <div className={`max-w-[78%] flex flex-col gap-2 ${isAI ? "" : "items-end"}`}>
        <div
          className={`px-4 py-3 text-sm leading-relaxed ${
            isAI
              ? "chat-bubble-ai rounded-2xl rounded-tl-sm text-foreground"
              : "chat-bubble-user rounded-2xl rounded-tr-sm text-white"
          }`}
        >
          {isAI ? renderAIContent(message.content) : message.content}
        </div>

        {isAI && message.options && message.options.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-1">
            {message.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => onOptionSelect && onOptionSelect(opt)}
                className="px-3 py-1.5 text-xs font-medium rounded-full border border-primary/30 text-primary hover:bg-primary hover:text-white transition-all duration-200 cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}