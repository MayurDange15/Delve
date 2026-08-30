import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";

const WORKFLOWS = [
  { id: "deepResearch", label: "Deep Research", cost: 25, icon: "psychology" },
  { id: "autoresearch", label: "Autoresearch", cost: 25, icon: "auto_mode" },
  { id: "literatureReview", label: "Lit Review", cost: 10, icon: "menu_book" },
  {
    id: "biomedicalLit",
    label: "Biomedical Lit",
    cost: 10,
    icon: "lab_profile",
  },
  { id: "paperRank", label: "PaperRank", cost: 10, icon: "leaderboard" },
  { id: "codeAuditReplication", label: "Code Audit", cost: 15, icon: "code" },
  {
    id: "mlTrainingRecipe",
    label: "ML Recipe",
    cost: 15,
    icon: "model_training",
  },
  { id: "sourceComparison", label: "Source Compare", cost: 8, icon: "compare" },
  { id: "draftWriting", label: "Draft Writer", cost: 8, icon: "edit_note" },
  { id: "watch", label: "Research Watch", cost: 8, icon: "visibility" },
  { id: "groundedQA", label: "Grounded Q&A", cost: 2, icon: "quiz" },
];

export default function ResearchStudio({ userBalance, onBalanceUpdate }) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [selectedWorkflow, setSelectedWorkflow] = useState("deepResearch");
  const [targetLang, setTargetLang] = useState("en");
  const [isStreaming, setIsStreaming] = useState(false);
  const [thoughtSteps, setThoughtSteps] = useState([]);
  const [finalReport, setFinalReport] = useState("");
  const [citations, setCitations] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [currentCredits, setCurrentCredits] = useState(userBalance ?? 100);

  useEffect(() => {
    if (userBalance !== undefined) {
      setCurrentCredits(userBalance);
    }
  }, [userBalance]);

  const changeLanguage = (lang) => {
    setTargetLang(lang);
    i18n.changeLanguage(lang);
  };

  const executePipeline = async () => {
    if (!query.trim()) return;

    setIsStreaming(true);
    setThoughtSteps([]);
    setFinalReport("");
    setCitations([]);
    setErrorMessage("");

    try {
      const response = await fetch("/api/research/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workflow: selectedWorkflow,
          query,
          targetLanguage: targetLang,
        }),
      });

      if (response.status === 402) {
        const errorData = await response.json();
        setErrorMessage(
          `Insufficient credits (${errorData.currentBalance}). Required: ${errorData.requiredCredits}`,
        );
        setIsStreaming(false);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop();

        for (const line of lines) {
          if (line.startsWith("event: ")) {
            const eventType = line.split("\n")[0].replace("event: ", "").trim();
            const rawData = line.split("\ndata: ")[1];
            if (!rawData) continue;

            const data = JSON.parse(rawData);

            if (eventType === "init") {
              if (data.remainingCredits !== undefined) {
                setCurrentCredits(data.remainingCredits);
                if (onBalanceUpdate) {
                  onBalanceUpdate(data.remainingCredits);
                }
              }
            } else if (eventType === "step") {
              setThoughtSteps((prev) => [...prev, data]);
            } else if (eventType === "complete") {
              setFinalReport(data.finalReport);
              setCitations(data.citations || []);
            } else if (eventType === "error") {
              setErrorMessage(data.message);
            }
          }
        }
      }
    } catch (err) {
      setErrorMessage(
        err.message || "Error communicating with research agent engine.",
      );
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 max-w-7xl mx-auto space-y-6 font-sans">
      {/* Header Bar */}
      <header className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition flex items-center justify-center"
            title="Return to Home"
          >
            <span className="material-symbols-outlined text-lg">home</span>
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-cyan-400">
                auto_awesome
              </span>
              {t("appTitle")}
            </h1>
            <p className="text-xs text-slate-400">{t("subtitle")}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 flex items-center gap-2">
            <span className="material-symbols-outlined text-amber-400 text-sm">
              bolt
            </span>
            <span className="text-xs font-semibold text-slate-200">
              {currentCredits} Credits
            </span>
          </div>

          <select
            value={targetLang}
            onChange={(e) => changeLanguage(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="es">Español (Spanish)</option>
            <option value="fr">Français (French)</option>
            <option value="de">Deutsch (German)</option>
            <option value="ja">日本語 (Japanese)</option>
          </select>
        </div>
      </header>

      {/* Input Section */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("queryPlaceholder")}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-4 pr-28 py-3 text-sm focus:outline-none focus:border-cyan-500 text-slate-100 placeholder-slate-500"
          />
          <button
            onClick={executePipeline}
            disabled={isStreaming || !query.trim()}
            className="absolute right-2 top-2 bottom-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white px-4 rounded-md text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <span className="material-symbols-outlined text-sm">
              {isStreaming ? "sync" : "rocket_launch"}
            </span>
            {isStreaming ? t("running") : t("executeBtn")}
          </button>
        </div>

        {/* Workflow Tabs */}
        <div>
          <label className="text-xs font-semibold text-slate-400 mb-2 block">
            {t("selectWorkflow")}
          </label>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
            {WORKFLOWS.map((wf) => (
              <button
                key={wf.id}
                onClick={() => setSelectedWorkflow(wf.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  selectedWorkflow === wf.id
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
                    : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200"
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  {wf.icon}
                </span>
                {wf.label}
                <span className="text-[10px] text-slate-500 bg-slate-900 px-1 rounded">
                  -{wf.cost}c
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {errorMessage && (
        <div className="p-3 bg-red-950/50 border border-red-800 rounded-lg text-red-300 text-xs flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">error</span>
          {errorMessage}
        </div>
      )}

      {/* Main Studio Viewport */}
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Thought Stream Panel */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col h-150">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <span className="material-symbols-outlined text-cyan-400 text-sm">
              schema
            </span>
            {t("thoughtProcess")}
          </h2>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {thoughtSteps.length === 0 && (
              <p className="text-xs text-slate-500 italic text-center mt-20">
                {t("noJob")}
              </p>
            )}

            <AnimatePresence>
              {thoughtSteps.map((step, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-cyan-400">
                      {step.agent}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded ${
                        step.status === "completed"
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : "bg-amber-950 text-amber-400 border border-amber-800"
                      }`}
                    >
                      {step.status}
                    </span>
                  </div>
                  <p className="text-slate-300">{step.stepName}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>

        {/* Final Synthesized Output Viewport */}
        <section className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col h-150 overflow-hidden">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <span className="material-symbols-outlined text-cyan-400 text-sm">
              article
            </span>
            {t("finalReport")}
          </h2>

          <div className="flex-1 overflow-y-auto pr-2 prose prose-invert prose-xs max-w-none">
            {finalReport ? (
              <ReactMarkdown>{finalReport}</ReactMarkdown>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                {isStreaming
                  ? "Streaming findings from agent network..."
                  : "No output report available"}
              </div>
            )}
          </div>

          {/* Grounded Citation Footer */}
          {citations.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-800">
              <h3 className="text-[11px] font-semibold text-slate-400 mb-2">
                {t("citations")}
              </h3>
              <div className="flex gap-2 overflow-x-auto">
                {citations.map((c, i) => (
                  <a
                    key={i}
                    href={c.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] bg-slate-950 border border-slate-800 text-cyan-400 px-2.5 py-1 rounded hover:border-cyan-500 transition truncate max-w-50"
                  >
                    {c.title}
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
