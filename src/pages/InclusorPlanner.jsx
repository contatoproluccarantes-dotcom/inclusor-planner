import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { backend } from "@/api/client";
import { calculateFinancialPlan } from "@/lib/financialCalculations";
import { buildSystemPrompt, getWelcomeMessage, getAboutMessage, RESPONSE_SCHEMA } from "@/lib/interviewFlow";
import ChatBubble from "@/components/chat/ChatBubble";
import ChatInput from "@/components/chat/ChatInput";
import TypingIndicator from "@/components/chat/TypingIndicator";
import GeneratingPlan from "@/components/chat/GeneratingPlan";
import { syncPostParentsFromChat } from "@/lib/postParentsSync";
import { checkAndUnlockAchievements } from "@/lib/achievementsSync";
import { syncCaregiverFromChat } from "@/lib/caregiverSync";
import { LogIn, LogOut, User, ChevronDown, LayoutDashboard, CheckCircle2, Menu } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";

const BLOCK_LABELS = {
  identificacao: "Identificação",
  contexto: "Contexto",
  cuidado: "Cuidado e rotina",
  financas: "Finanças",
  despesas: "Despesas específicas",
  direitos: "Direitos e benefícios",
  futuro: "Futuro",
  pos_pais: "Pós-pais",
  revisao: "Revisão",
};

export default function InclusorPlanner() {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [collectedData, setCollectedData] = useState({});
  const [stage, setStage] = useState("welcome");
  const [planResult, setPlanResult] = useState(null);
  const [planVersion, setPlanVersion] = useState(0);
  const [diagnosis, setDiagnosis] = useState(null);
  const [diagnosisReason, setDiagnosisReason] = useState("");
  const [user, setUser] = useState(null);
  const [showAuthOptions, setShowAuthOptions] = useState(false);
  const [interviewProgress, setInterviewProgress] = useState(0);
  const [interviewBlock, setInterviewBlock] = useState(null);
  const [basicComplete, setBasicComplete] = useState(false);
  const messagesEndRef = useRef(null);
  const conversationRef = useRef([]);
  const planVersionRef = useRef(0);
  const planIdRef = useRef(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    backend.auth.me().then((u) => setUser(u)).catch(() => setUser(null)).finally(() => setAuthChecked(true));
  }, []);

  // Load existing plan and chat messages from DB when user is known; otherwise show welcome.
  useEffect(() => {
    if (!authChecked) return;
    if (!user) {
      const welcome = getWelcomeMessage();
      setMessages([welcome]);
      conversationRef.current = [welcome];
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const existing = await backend.entities.UserPlan.filter({ created_by_id: user.id }, "-created_date", 1);
        if (cancelled) return;
        if (existing && existing.length > 0) {
          const plan = existing[0];
          planIdRef.current = plan.id;

          // ChatMessage entity is the single source of truth for conversation history
          const chatMsgs = await backend.entities.ChatMessage.filter({ created_by_id: user.id }, "message_order", 200);
          if (cancelled) return;

          let restored = [];
          if (chatMsgs && chatMsgs.length > 0) {
            restored = chatMsgs.map((m) => ({
              role: m.role,
              content: m.content,
              timestamp: m.timestamp,
              ...(m.options && m.options.length > 0 ? { options: m.options } : {}),
            }));
          } else if (plan.messages_history && plan.messages_history.length > 0) {
            // Migration: move legacy messages_history into dedicated ChatMessage records
            restored = plan.messages_history;
            for (let i = 0; i < restored.length; i++) {
              try {
                await backend.entities.ChatMessage.create({
                  conversation_id: plan.id,
                  role: restored[i].role || "assistant",
                  content: restored[i].content || "",
                  message_order: i,
                  options: restored[i].options || [],
                  timestamp: restored[i].timestamp || new Date().toISOString(),
                });
              } catch (e) {
                console.error("[InclusorPlanner] Migration error:", e);
              }
            }
          }

          if (restored.length > 0) {
            setMessages(restored);
            conversationRef.current = restored;
          } else {
            const welcome = getWelcomeMessage();
            setMessages([welcome]);
            conversationRef.current = [welcome];
          }

          // Restore plan data (strip built-in/internal fields)
          const { id: _pId, created_date: _pCd, updated_date: _pUd, created_by_id: _pCbi, messages_history: _pMh, plan_version: _pPv, last_updated: _pLu, ...planData } = plan;
          setCollectedData(planData);
          setDiagnosis(plan.diagnosis || null);
          setDiagnosisReason(plan.diagnosis_reason || "");
          setPlanVersion(plan.plan_version || 0);
          planVersionRef.current = plan.plan_version || 0;
          setInterviewProgress(plan.interview_progress || 0);
          setInterviewBlock(plan.interview_block || null);
          setBasicComplete(!!plan.basic_interview_complete);
          setPlanResult({
            projections_by_category: plan.projections_by_category || {},
            portfolio_suggestion: plan.portfolio_suggestion || [],
            monthly_savings_needed: plan.monthly_savings_needed || 0,
            total_30year_projection: plan.total_30year_projection || 0,
            current_monthly_disability_costs: plan.current_monthly_disability_costs || 0,
            years_to_adulthood: plan.years_to_adulthood || 0,
          });
          if (plan.basic_interview_complete) {
            setStage("results");
          }
        } else {
          planIdRef.current = null;
          const welcome = getWelcomeMessage();
          setMessages([welcome]);
          conversationRef.current = [welcome];
        }
      } catch (e) {
        if (cancelled) return;
        const welcome = getWelcomeMessage();
        setMessages([welcome]);
        conversationRef.current = [welcome];
      }
    })();
    return () => { cancelled = true; };
  }, [authChecked, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Persist (create or update) the user's plan data in the database.
  // Chat messages are stored as individual ChatMessage records — NOT in messages_history.
  const savePlanToDB = useCallback(async (data, result, diag, diagReason, lastEvent, block, progress, basicDone) => {
    if (!user) return;
    const { id: _id, created_date: _cd, updated_date: _ud, created_by_id: _cbi, messages_history: _mh, plan_version: _pv, last_updated: _lu, basic_interview_complete: _bic, ...cleanData } = data;
    const safeResult = result || calculateFinancialPlan(data);
    try {
      const planData = {
        ...cleanData,
        interview_block: block,
        interview_progress: progress,
        basic_interview_complete: !!basicDone,
        projections_by_category: safeResult.projections_by_category || {},
        portfolio_suggestion: safeResult.portfolio_suggestion || [],
        monthly_savings_needed: safeResult.monthly_savings_needed || 0,
        total_30year_projection: safeResult.total_30year_projection || 0,
        current_monthly_disability_costs: safeResult.current_monthly_disability_costs || 0,
        years_to_adulthood: safeResult.years_to_adulthood || 0,
        diagnosis: diag || null,
        diagnosis_reason: diagReason || "",
        last_event: lastEvent || null,
        plan_version: planVersionRef.current + 1,
        last_updated: new Date().toISOString(),
      };
      if (planIdRef.current) {
        await backend.entities.UserPlan.update(planIdRef.current, planData);
      } else {
        const created = await backend.entities.UserPlan.create(planData);
        if (created && created.id) {
          planIdRef.current = created.id;
        }
      }
      planVersionRef.current += 1;
      setPlanVersion(planVersionRef.current);
    } catch (e) {
      console.error("[InclusorPlanner] Erro ao salvar plano:", e);
    }
  }, [user]);

  // Persist a single chat message to the ChatMessage entity.
  // Ensures a conversation (UserPlan) exists before saving — creates one if needed,
  // and back-fills any earlier messages that haven't been persisted yet.
  const persistMessage = useCallback(async (msg, order) => {
    if (!user) return;
    if (!planIdRef.current) {
      try {
        const plan = await backend.entities.UserPlan.create({
          interview_progress: 0,
          last_updated: new Date().toISOString(),
        });
        planIdRef.current = plan.id;
        // Back-fill any messages that preceded this one (e.g. the welcome message)
        for (let i = 0; i < order; i++) {
          const earlier = conversationRef.current[i];
          if (earlier) {
            try {
              await backend.entities.ChatMessage.create({
                conversation_id: planIdRef.current,
                role: earlier.role,
                content: earlier.content,
                message_order: i,
                options: earlier.options || [],
                timestamp: earlier.timestamp || new Date().toISOString(),
              });
            } catch (e) { /* ignore individual back-fill errors */ }
          }
        }
      } catch (e) {
        console.error("[InclusorPlanner] Erro ao criar conversa:", e);
        return;
      }
    }
    try {
      await backend.entities.ChatMessage.create({
        conversation_id: planIdRef.current,
        role: msg.role,
        content: msg.content,
        message_order: order,
        options: msg.options || [],
        timestamp: msg.timestamp || new Date().toISOString(),
      });
    } catch (e) {
      console.error("[InclusorPlanner] Erro ao salvar mensagem:", e);
    }
  }, [user]);

  const sendToAI = useCallback(async (userText) => {
    const userMsg = { role: "user", content: userText, timestamp: new Date().toISOString() };
    const userOrder = conversationRef.current.length;
    setMessages((prev) => [...prev, userMsg]);
    conversationRef.current = [...conversationRef.current, userMsg];

    // Persist user message immediately to the ChatMessage entity — survives refresh/navigation
    await persistMessage(userMsg, userOrder);

    setIsTyping(true);

    // Truncate history to last 20 messages to avoid exceeding token limits
    const recentHistory = conversationRef.current.slice(-20);
    const history = recentHistory.map((m) => ({ role: m.role, content: m.content }));
    const systemPrompt = buildSystemPrompt(collectedData, stage, !!planResult);
    const prompt = `${systemPrompt}

HISTÓRICO DA CONVERSA:
${history.map((m) => `${m.role === "user" ? "USUÁRIO" : "ASSISTENTE"}: ${m.content}`).join("\n")}

Responda à última mensagem do usuário seguindo a REGRA DE SAÍDA (JSON estruturado).`;

    let aiResponse = null;

    // Attempt 1: with simplified JSON schema
    try {
      aiResponse = await backend.integrations.Core.InvokeLLM({ prompt, response_json_schema: RESPONSE_SCHEMA });
    } catch (e1) {
      console.error("[InclusorPlanner] InvokeLLM com schema falhou:", e1);
    }

    // If schema attempt failed or returned no reply, try without schema (returns plain text)
    if (!aiResponse || !aiResponse.reply) {
      try {
        const textResp = await backend.integrations.Core.InvokeLLM({ prompt });
        if (typeof textResp === "string") {
          // Try to extract JSON from the text response
          const jsonMatch = textResp.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            try {
              const parsed = JSON.parse(jsonMatch[0]);
              aiResponse = parsed.reply ? parsed : { ...parsed, reply: textResp.replace(jsonMatch[0], "").trim() || textResp };
            } catch {
              aiResponse = { reply: textResp, collected_data: {}, recalculate: false, is_complete: false };
            }
          } else {
            // No JSON found — use the plain text as the reply
            aiResponse = { reply: textResp, collected_data: {}, recalculate: false, is_complete: false };
          }
        } else if (typeof textResp === "object" && textResp !== null) {
          aiResponse = textResp.reply ? textResp : { ...textResp, reply: "Entendi. Vamos continuar." };
        }
      } catch (e2) {
        console.error("[InclusorPlanner] InvokeLLM sem schema tambem falhou:", e2);
      }
    }

    setIsTyping(false);

    // If all attempts failed, show a temporary error (NOT persisted in conversationRef)
    // The user message was already saved before the AI call, so it survives refresh
    if (!aiResponse || !aiResponse.reply) {
      const errMsg = { role: "assistant", content: "Estou com uma dificuldade tecnica agora, mas sua mensagem foi salva. Tente novamente em alguns segundos. 🙏", timestamp: new Date().toISOString() };
      setMessages((prev) => [...prev, errMsg]);
      return;
    }

    // Save milestone event to the timeline if the AI detected one
    if (aiResponse.milestone_event && user) {
      try {
        const me = await backend.entities.Milestone.create({
          ...aiResponse.milestone_event,
          source: "chat",
        });
      } catch (e) {
        console.error("[InclusorPlanner] Erro ao salvar marco da linha do tempo:", e);
      }
    }

    // Sync post-parents planning updates from chat
    if (aiResponse.post_parents_update && user) {
      try {
        await syncPostParentsFromChat(user.id, aiResponse.post_parents_update);
      } catch (e) {
        console.error("[InclusorPlanner] Erro ao sincronizar planejamento de longo prazo:", e);
      }
    }

    // Sync caregiver updates from chat
    if (aiResponse.caregiver_update && user) {
      try {
        await syncCaregiverFromChat(user.id, aiResponse.caregiver_update);
      } catch (e) {
        console.error("[InclusorPlanner] Erro ao sincronizar cuidador:", e);
      }
    }

    // Structured response
    const reply = aiResponse?.reply || "Entendi. Vamos continuar.";
    const incomingData = aiResponse?.collected_data || {};
    const diag = aiResponse?.diagnosis || null;
    const diagReason = aiResponse?.diagnosis_reason || "";
    if (diag) { setDiagnosis(diag); setDiagnosisReason(diagReason); }
    const recalculate = !!aiResponse?.recalculate;
    const isComplete = !!aiResponse?.is_complete;
    const options = Array.isArray(aiResponse?.options) ? aiResponse.options.filter(o => !/[*#]/.test(o)) : [];
    const newProgress = aiResponse?.interview_progress != null ? aiResponse.interview_progress : interviewProgress;
    const newBlock = aiResponse?.interview_block || interviewBlock;
    if (aiResponse?.interview_progress != null) setInterviewProgress(newProgress);
    if (aiResponse?.interview_block) setInterviewBlock(newBlock);
    const basicCompleteNow = !!aiResponse?.basic_interview_complete;
    if (basicCompleteNow) setBasicComplete(true);
    const basicDone = basicCompleteNow || basicComplete;

    // Merge new data into collected data (only non-null values)
    const newCollected = { ...collectedData };
    Object.keys(incomingData).forEach((k) => {
      if (incomingData[k] !== null && incomingData[k] !== undefined) {
        newCollected[k] = incomingData[k];
      }
    });
    if (newCollected.disability_severity) {
      newCollected.disability_severity = String(newCollected.disability_severity).toLowerCase();
    }
    if (basicCompleteNow || basicComplete) {
      newCollected.basic_interview_complete = true;
    }
    setCollectedData(newCollected);

    // Assistant message
    const aiMsg = { role: "assistant", content: reply, options, timestamp: new Date().toISOString() };
    const aiOrder = conversationRef.current.length;
    setMessages((prev) => [...prev, aiMsg]);
    conversationRef.current = [...conversationRef.current, aiMsg];

    // Persist AI response to the ChatMessage entity
    persistMessage(aiMsg, aiOrder);

    const shouldGenerate = (basicCompleteNow || basicComplete) && !planResult;
    const shouldRecalc = recalculate && planResult;

    if (shouldGenerate) {
      // Basic interview complete — save plan data, then show generating screen
      const result = calculateFinancialPlan(newCollected);
      setPlanResult(result);
      savePlanToDB(newCollected, result, diag, diagReason, null, newBlock, newProgress, basicDone);
      setStage("generating");
      setTimeout(() => {
        setStage("results");
      }, 2000);
    } else {
      // During interview or monitoring — save partial plan data after each answer
      const result = calculateFinancialPlan(newCollected);
      setPlanResult(result);
      savePlanToDB(newCollected, result, diag, diagReason, shouldRecalc ? reply : null, newBlock, newProgress, basicDone);
    }

    // Check and unlock achievements after each chat interaction
    if (user) {
      checkAndUnlockAchievements(user.id).catch(() => {});
    }
  }, [collectedData, stage, planResult, savePlanToDB, persistMessage, basicComplete, interviewProgress, interviewBlock, diagnosis, diagnosisReason, user]);

  const handleOptionSelect = useCallback(async (option) => {
    if (option === "ℹ️ Saiba mais sobre o Inclusor") {
      const userMsg = { role: "user", content: option, timestamp: new Date().toISOString() };
      const userOrder = conversationRef.current.length;
      const aboutMsg = getAboutMessage();
      const aboutOrder = userOrder + 1;
      setMessages((prev) => [...prev, userMsg, aboutMsg]);
      conversationRef.current = [...conversationRef.current, userMsg, aboutMsg];
      await persistMessage(userMsg, userOrder);
      persistMessage(aboutMsg, aboutOrder);
      return;
    }
    if (option === "🔙 Voltar") {
      const userMsg = { role: "user", content: option, timestamp: new Date().toISOString() };
      const userOrder = conversationRef.current.length;
      const welcome = getWelcomeMessage();
      const welcomeOrder = userOrder + 1;
      setMessages((prev) => [...prev, userMsg, welcome]);
      conversationRef.current = [...conversationRef.current, userMsg, welcome];
      await persistMessage(userMsg, userOrder);
      persistMessage(welcome, welcomeOrder);
      return;
    }
    sendToAI(option);
  }, [sendToAI, persistMessage]);

  const handleLogin = () => backend.auth.redirectToLogin(window.location.pathname);
  const handleLogout = () => backend.auth.logout();

  return (
    <div className="flex bg-background" style={{ height: "100dvh" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
      {/* Header — padronizado com as demais telas */}
      <header className="flex items-center gap-4 px-5 py-4 border-b border-purple-100 bg-white/60 backdrop-blur-sm z-20">
        <button onClick={() => setSidebarOpen(true)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl md:text-3xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Meu <span className="text-purple-700">Chat</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/dashboard")}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
            style={{ background: "hsl(var(--brand))" }}>
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Meu Painel</span>
          </button>
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowAuthOptions(!showAuthOptions)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-sm">
                <div className="w-6 h-6 rounded-full flex items-center justify-center bg-zinc-50">
                  <User className="w-3 h-3 text-black" />
                </div>
                <span className="hidden sm:block text-xs font-medium text-foreground max-w-[120px] truncate">
                  {user.full_name || user.email}
                </span>
                <ChevronDown className="w-3 h-3 text-muted-foreground" />
              </button>
              {showAuthOptions && (
                <div className="absolute right-0 top-full mt-2 bg-card border border-border rounded-xl shadow-lg p-1 min-w-[160px]">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-foreground hover:bg-muted rounded-lg transition-colors">
                    <LogOut className="w-3 h-3" /> Sair da conta
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={handleLogin}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold gradient-bg text-white hover:opacity-90 transition-opacity shadow-sm">
              <LogIn className="w-3 h-3" />
              <span>Entrar</span>
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col max-w-3xl mx-auto w-full min-h-0 overflow-hidden pb-[calc(84px+env(safe-area-inset-bottom,0px))] md:pb-0">
        {stage === "generating" ? (
          <GeneratingPlan />
        ) : (
          <>
            {/* Progress bar — entrevista básica */}
            {!basicComplete && messages.length > 1 && (
              <div className="flex-shrink-0 px-4 pt-2">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-purple-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(5, interviewProgress)}%`, background: "hsl(var(--brand))" }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-muted-foreground whitespace-nowrap">{interviewProgress}%</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1 text-center">
                  {interviewProgress < 25 ? "Você está no início da entrevista" : interviewProgress < 75 ? "Continue respondendo para liberar seu painel" : "Falta pouco para liberar seu painel"}
                </p>
              </div>
            )}
            {/* Painel liberado banner */}
            {basicComplete && (
              <div className="flex-shrink-0 px-4 pt-2">
                <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-green-200 bg-green-50">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-green-800">Painel liberado!</p>
                      <p className="text-xs text-green-700">Seu painel já está disponível. Continue respondendo para enriquecer o plano.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white shadow-sm flex-shrink-0"
                    style={{ background: "hsl(var(--brand))" }}>
                    <LayoutDashboard className="w-3.5 h-3.5" /> Meu Painel
                  </button>
                </div>
              </div>
            )}
            {/* Chat — interview or monitoring */}
            <div className="flex-1 overflow-y-auto scrollbar-hide px-4 py-4 space-y-4 min-h-0">
              <AnimatePresence initial={false}>
                {messages.map((msg, i) => (
                  <ChatBubble key={i} message={msg} onOptionSelect={handleOptionSelect} />
                ))}
              </AnimatePresence>
              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
            <ChatInput
              onSend={sendToAI}
              disabled={isTyping || stage === "generating"}
              placeholder="Digite sua mensagem..."
            />
          </>
        )}
      </main>

      <footer className="flex-shrink-0 text-center py-3 px-4 pb-[calc(84px+env(safe-area-inset-bottom,0px))] md:pb-3">
        <p className="text-xs text-muted-foreground">Inclusor Planner - Sua melhor amiga para a inclusão | by InclusorAI© · 2026</p>
      </footer>
      </div>
    </div>
  );
}