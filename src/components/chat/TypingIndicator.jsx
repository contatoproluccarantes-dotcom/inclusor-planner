export default function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-in-up">
      <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 shadow-md">
        <img src="/brand/inclusor-icon.png" alt="Inclusor" className="w-full h-full object-cover" />
      </div>
      <div className="chat-bubble-ai rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1.5 items-center h-5">
          <div className="w-2 h-2 rounded-full bg-primary/60 typing-dot"></div>
          <div className="w-2 h-2 rounded-full bg-primary/60 typing-dot"></div>
          <div className="w-2 h-2 rounded-full bg-primary/60 typing-dot"></div>
        </div>
      </div>
    </div>
  );
}