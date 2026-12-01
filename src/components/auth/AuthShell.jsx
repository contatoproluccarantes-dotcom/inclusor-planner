import React from "react";

const LOGO_URL = "/brand/illustration-hero.png";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex flex-col welcome-mobile-light relative overflow-hidden">
      {/* Soft pastel gradient blobs (cohesive with Welcome screen) */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-72 h-72 rounded-full" style={{ background: "radial-gradient(circle, rgba(253,230,233,0.55) 0%, transparent 70%)" }} />
        <div className="absolute top-24 right-0 w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, rgba(224,247,250,0.55) 0%, transparent 70%)" }} />
        <div className="absolute bottom-10 left-10 w-48 h-48 rounded-full" style={{ background: "radial-gradient(circle, rgba(255,248,225,0.45) 0%, transparent 70%)" }} />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-5 py-8 relative z-10">
        <div className="w-full max-w-md">
          {/* Brand */}
          <div className="flex flex-col items-center mb-6">
            <img src={LOGO_URL} alt="Inclusor" className="w-20 h-20 object-contain" />
            <p className="mt-1 text-sm font-semibold tracking-tight text-gray-700" style={{ fontFamily: "'Poppins', sans-serif" }}>
              inclusor<span style={{ color: "#a80a99" }}>PLANNER</span>
            </p>
          </div>

          {/* Premium card */}
          <div className="bg-white rounded-[32px] shadow-xl border border-purple-100 p-6 sm:p-8">
            {title && (
              <h1 className="text-2xl font-bold text-gray-900 mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {title}
              </h1>
            )}
            {subtitle && <p className="text-sm text-gray-500 mb-5">{subtitle}</p>}
            {children}
          </div>

          <p className="mt-5 text-center text-[11px] text-gray-400 leading-relaxed">
            Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade do Inclusor Planner.
          </p>
        </div>
      </div>
    </div>
  );
}