import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";

export default function ChatInput({ onSend, disabled, placeholder = "Digite sua resposta..." }) {
  const [value, setValue] = useState("");
  const taRef = useRef(null);
  const [kbOffset, setKbOffset] = useState(0);

  // Track mobile keyboard via Visual Viewport API so the composer stays above it
  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;
    const vv = window.visualViewport;
    const onResize = () => {
      const layoutH = window.innerHeight;
      const diff = layoutH - vv.height - vv.offsetTop;
      setKbOffset(diff > 0 ? diff : 0);
    };
    vv.addEventListener("resize", onResize);
    vv.addEventListener("scroll", onResize);
    return () => {
      vv.removeEventListener("resize", onResize);
      vv.removeEventListener("scroll", onResize);
    };
  }, []);

  // Auto-resize textarea
  const autoResize = () => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
  };

  useEffect(autoResize, [value]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!value.trim() || disabled) return;
    onSend(value.trim());
    setValue("");
    requestAnimationFrame(() => {
      if (taRef.current) taRef.current.style.height = "48px";
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div
      className="sticky bottom-0 z-30"
      style={{
        paddingBottom: `calc(env(safe-area-inset-bottom, 0px) + ${kbOffset}px)`,
      }}
    >
      <div className="bg-card border-t border-border px-3 pt-3 pb-3">
        <form onSubmit={handleSubmit} className="flex items-end gap-2 max-w-3xl mx-auto">
          <div className="flex-1 relative">
            <textarea
              ref={taRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled}
              rows={1}
              className="w-full px-4 py-3 text-[15px] leading-relaxed rounded-3xl border border-border bg-background text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 resize-none disabled:opacity-50 transition-all"
              style={{ minHeight: "48px", maxHeight: "120px" }}
            />
          </div>
          <button
            type="submit"
            disabled={!value.trim() || disabled}
            aria-label="Enviar"
            className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center flex-shrink-0 disabled:opacity-30 hover:scale-105 active:scale-95 transition-transform shadow-lg">
            <Send className="w-5 h-5 text-white" />
          </button>
        </form>
      </div>
    </div>
  );
}