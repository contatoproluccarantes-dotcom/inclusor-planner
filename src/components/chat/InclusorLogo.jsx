export default function InclusorLogo({ size = "md" }) {
  const sizes = {
    sm: { container: "w-8 h-8", text: "text-lg" },
    md: { container: "w-12 h-12", text: "text-2xl" },
    lg: { container: "w-16 h-16", text: "text-3xl" }
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="flex items-center gap-3">
      <div className="w-36 md:w-44 h-auto">
        <img src="/brand/inclusor-wordmark.png" alt="Inclusor" className="block w-full h-auto" style={{ aspectRatio: "1280 / 650" }} />
      </div>
      <div>
        <span className={`${s.text} font-black tracking-tight`}>
          <span className="gradient-text"></span>
          
        </span>
        
      </div>
    </div>);

}