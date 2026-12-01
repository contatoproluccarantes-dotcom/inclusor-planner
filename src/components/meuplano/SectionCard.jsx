export default function SectionCard({ icon: Icon, title, subtitle, children, action }) {
  return (
    <section className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm animate-fade-in-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="w-4 h-4 text-purple-500" />}
          <div>
            <h2 className="font-bold text-foreground text-base">{title}</h2>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}