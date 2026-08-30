import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import GoogleSignInButton from "../components/GoogleSignInButton";

export default function HomePage({ user, onLogin, onLogout }) {
  const navigate = useNavigate();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);

  const handleStartDemo = async () => {
    setIsLoadingDemo(true);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.success) {
        onLogin(data.user);
        navigate("/studio");
      }
    } catch (err) {
      console.error("Demo login failed", err);
    } finally {
      setIsLoadingDemo(false);
    }
  };

  const workflows = [
    {
      id: "deepResearch",
      title: "Deep Multi-Agent Research",
      cost: "25 Credits",
      icon: "psychology",
      desc: "Full recursive search, cross-source synthesis, reviewer audit & grounded references.",
    },
    {
      id: "autoresearch",
      title: "Autoresearch Loop",
      cost: "25 Credits",
      icon: "auto_mode",
      desc: "Continuous autonomous hypothesis generation, verification and paper draft generation.",
    },
    {
      id: "literatureReview",
      title: "Literature Review",
      cost: "10 Credits",
      icon: "menu_book",
      desc: "Comprehensive systematic mapping of recent preprints, benchmarks, and citations.",
    },
    {
      id: "codeAuditReplication",
      title: "Code Audit & Replication",
      cost: "15 Credits",
      icon: "code",
      desc: "Audit GitHub repos, inspect model codebases, and construct reproduction steps.",
    },
    {
      id: "mlTrainingRecipe",
      title: "ML Training Recipe",
      cost: "15 Credits",
      icon: "model_training",
      desc: "Generate hyperparameter tuning configs, compute estimates, and training scripts.",
    },
    {
      id: "biomedicalLit",
      title: "Biomedical Literature",
      cost: "10 Credits",
      icon: "lab_profile",
      desc: "Targeted PubMed and clinical literature extraction with evidence scoring.",
    },
  ];

  const features = [
    {
      icon: "account_tree",
      title: "Multi-Agent Intelligence",
      desc: "Researcher, Reviewer, Writer, and Verifier agents collaborate synchronously to produce publication-grade findings.",
    },
    {
      icon: "verified",
      title: "Fact-Grounded References",
      desc: "Zero hallucination tolerance. Every assertion is backed by grounded DOI, arXiv, and open-access URL citations.",
    },
    {
      icon: "translate",
      title: "Multilingual Synthesis",
      desc: "Generate research outputs in over 6 target languages including English, Hindi, Spanish, French, German, and Japanese.",
    },
    {
      icon: "bolt",
      title: "Flexible Credit System",
      desc: "Pay only for what you run. Receive 50 free credits upon registration or launch instant demo sessions.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="material-symbols-outlined text-cyan-400 text-3xl">
              auto_awesome
            </span>
            <span className="text-xl font-extrabold tracking-tight bg-linear-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
              Delve
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#workflows" className="hover:text-cyan-400 transition">
              Workflows
            </a>
            <a href="#features" className="hover:text-cyan-400 transition">
              Capabilities
            </a>
            <a href="#pricing" className="hover:text-cyan-400 transition">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-4">
                {user.role === "admin" && (
                  <Link
                    to="/admin"
                    className="bg-purple-950/80 hover:bg-purple-900 border border-purple-800 text-purple-300 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <span className="material-symbols-outlined text-sm">
                      admin_panel_settings
                    </span>
                    Admin Panel
                  </Link>
                )}
                <Link
                  to="/studio"
                  className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition shadow-lg shadow-cyan-900/30"
                >
                  <span className="material-symbols-outlined text-sm">
                    terminal
                  </span>
                  Research Studio
                </Link>
                <button
                  onClick={onLogout}
                  className="text-slate-400 hover:text-slate-200 text-xs font-medium"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={handleStartDemo}
                  disabled={isLoadingDemo}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <span className="material-symbols-outlined text-sm">
                    play_circle
                  </span>
                  {isLoadingDemo ? "Launching..." : "Try Demo"}
                </button>
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition shadow-md shadow-cyan-900/20"
                >
                  Sign In / Register
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 md:py-32 px-6 bg-linear-to-b from-slate-950 via-slate-900/50 to-slate-950">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-87.5 bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-800/60 text-cyan-300 text-xs font-medium"
          >
            <span className="material-symbols-outlined text-sm text-cyan-400">
              neurology
            </span>
            Next-Gen Autonomous Research Infrastructure
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight"
          >
            Empower Your Scientific Discovery with{" "}
            <span className="bg-linear-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
              Collaborative AI Agents
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed"
          >
            Delve coordinates a network of autonomous agents—Researchers, Peer
            Reviewers, Technical Writers, and Fact Verifiers—to execute
            end-to-end literature search, paper audits, and code analysis.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <button
              onClick={handleStartDemo}
              disabled={isLoadingDemo}
              className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-xl shadow-cyan-900/40"
            >
              <span className="material-symbols-outlined text-base">
                rocket_launch
              </span>
              Launch Instant Demo Workspace
            </button>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 px-8 py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              Get Started Free (50 Credits)
            </button>
          </motion.div>
        </div>
      </section>

      {/* Workflows Showcase */}
      <section id="workflows" className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-400">
            Specialized Workflows
          </h2>
          <p className="text-2xl md:text-3xl font-bold text-white">
            Purpose-Built Autonomous Pipelines
          </p>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Choose from tailored agent workflows designed for academics, machine
            learning researchers, and engineers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workflows.map((wf) => (
            <div
              key={wf.id}
              className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/50 transition group flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 group-hover:border-cyan-500/30 text-cyan-400 transition">
                    <span className="material-symbols-outlined text-2xl">
                      {wf.icon}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium bg-slate-950 text-cyan-400 border border-cyan-800/40 px-2.5 py-1 rounded-full">
                    {wf.cost}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">{wf.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">
                  {wf.desc}
                </p>
              </div>
              <button
                onClick={handleStartDemo}
                className="text-xs font-semibold text-cyan-400 group-hover:text-cyan-300 flex items-center gap-1 pt-2"
              >
                Execute Workflow
                <span className="material-symbols-outlined text-sm">
                  arrow_forward
                </span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Capabilities */}
      <section
        id="features"
        className="py-20 px-6 bg-slate-900/40 border-y border-slate-800/80"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-3 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Core Capabilities
            </h2>
            <p className="text-2xl md:text-3xl font-bold text-white">
              Why Researchers Rely on Delve
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feat, idx) => (
              <div key={idx} className="space-y-3 p-4">
                <div className="w-10 h-10 rounded-lg bg-cyan-950/60 border border-cyan-800/50 flex items-center justify-center text-cyan-400">
                  <span className="material-symbols-outlined text-xl">
                    {feat.icon}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{feat.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing / Credits Section */}
      <section id="pricing" className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-400">
            Transparent Credit Model
          </h2>
          <p className="text-2xl md:text-3xl font-bold text-white">
            Simple Pay-As-You-Go Credits
          </p>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Get started with 50 free signup credits or jump right in with Demo
            mode. Recharge anytime with secure Razorpay payment integration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {/* Starter Plan */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">Starter</h3>
              <div className="text-3xl font-extrabold text-white">
                ₹499{" "}
                <span className="text-xs font-normal text-slate-400">
                  / $7 USD
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Ideal for individual researchers and students exploring AI
                literature synthesis.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-cyan-400 text-sm">
                    check
                  </span>
                  200 Research Credits
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-cyan-400 text-sm">
                    check
                  </span>
                  Access to all 11 workflows
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-cyan-400 text-sm">
                    check
                  </span>
                  Multilingual output translations
                </li>
              </ul>
            </div>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-cyan-300 py-2.5 rounded-xl font-semibold text-xs transition"
            >
              Get Started
            </button>
          </div>

          {/* Pro Plan */}
          <div className="bg-linear-to-b from-slate-900 to-cyan-950/30 border-2 border-cyan-500 rounded-2xl p-6 space-y-6 flex flex-col justify-between relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-cyan-500 text-slate-950 font-bold text-[10px] uppercase tracking-wider px-3 py-0.5 rounded-full">
              Most Popular
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">Pro Scholar</h3>
              <div className="text-3xl font-extrabold text-white">
                ₹1,499{" "}
                <span className="text-xs font-normal text-slate-400">
                  / $20 USD
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Designed for active ML engineers, PhD researchers, and lab
                teams.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-cyan-400 text-sm">
                    check
                  </span>
                  750 Research Credits
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-cyan-400 text-sm">
                    check
                  </span>
                  Priority agent processing
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-cyan-400 text-sm">
                    check
                  </span>
                  Full code audit & replication workflows
                </li>
              </ul>
            </div>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-2.5 rounded-xl font-semibold text-xs transition shadow-lg shadow-cyan-900/40"
            >
              Get Started
            </button>
          </div>

          {/* Scholar Plan */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">Lab / Enterprise</h3>
              <div className="text-3xl font-extrabold text-white">
                ₹2,999{" "}
                <span className="text-xs font-normal text-slate-400">
                  / $40 USD
                </span>
              </div>
              <p className="text-xs text-slate-400">
                High-volume research synthesis for institutions and engineering
                orgs.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-cyan-400 text-sm">
                    check
                  </span>
                  1,800 Research Credits
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-cyan-400 text-sm">
                    check
                  </span>
                  Unlimited job history retention
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-cyan-400 text-sm">
                    check
                  </span>
                  Dedicated support
                </li>
              </ul>
            </div>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-cyan-300 py-2.5 rounded-xl font-semibold text-xs transition"
            >
              Get Started
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-10 px-6 bg-slate-950 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-cyan-400 text-xl">
              auto_awesome
            </span>
            <span className="font-bold text-slate-300">
              Delve AI Research Workspace
            </span>
          </div>
          <p>
            © {new Date().getFullYear()} Delve Inc. Autonomous Multi-Agent
            Systems.
          </p>
        </div>
      </footer>

      {/* Auth Modal */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full space-y-6 relative shadow-2xl">
            <button
              onClick={() => setIsAuthModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            <div className="text-center space-y-2">
              <div className="inline-flex p-3 bg-slate-950 rounded-xl border border-slate-800 text-cyan-400">
                <span className="material-symbols-outlined text-2xl">
                  auto_awesome
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">Welcome to Delve</h3>
              <p className="text-xs text-slate-400">
                Sign in to access your multi-agent research dashboard and
                credits.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleStartDemo}
                disabled={isLoadingDemo}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <span className="material-symbols-outlined text-sm">
                  play_circle
                </span>
                {isLoadingDemo ? "Starting..." : "Continue with Demo Mode"}
              </button>

              <div className="relative flex py-1 items-center">
                <div className="grow border-t border-slate-800"></div>
                <span className="shrink mx-2 text-[10px] uppercase text-slate-500 font-semibold">
                  Or Google Sign-In
                </span>
                <div className="grow border-t border-slate-800"></div>
              </div>

              <GoogleSignInButton
                onAuthSuccess={(userData) => {
                  onLogin(userData);
                  setIsAuthModalOpen(false);
                  navigate("/studio");
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
