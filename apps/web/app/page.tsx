"use client";

import { useEffect, useState } from "react";
import { Activity, Bot, Check, ChevronRight, CircleDollarSign, Command, Database, Inbox, LayoutDashboard, Play, Settings, ShieldCheck, Sparkles, Users, Workflow, Zap } from "lucide-react";

type Action = { id: string; title: string; detail: string; tool: string; requiresApproval: boolean };
type Result = { id: string; status: string; summary: string; reasoningSummary: string; actions: Action[]; provider: string; model: string; createdAt: string };
declare global { interface Window { nexus?: { runAgent(request: {goal:string; mode:string; provider:string}): Promise<Result>; history(): Promise<Result[]>; platform: string } } }

const nav = [
  [LayoutDashboard, "Command Center"], [Inbox, "Unified Inbox"], [Bot, "Agents"], [Activity, "Activity"],
  [Users, "CRM & Leads"], [Database, "Knowledge"], [Workflow, "Workflows"], [Settings, "Settings"]
] as const;

const agents = [
  { name: "Orchestrator", role: "Coordinates every mission", state: "Online", color: "violet" },
  { name: "Research", role: "Finds and verifies information", state: "Ready", color: "blue" },
  { name: "Communications", role: "Drafts approved conversations", state: "Ready", color: "pink" }
];

export default function Home() {
  const [goal, setGoal] = useState("");
  const [mode, setMode] = useState("approval");
  const [provider, setProvider] = useState("openrouter");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<Result[]>([]);
  useEffect(() => { window.nexus?.history().then(setHistory).catch(() => undefined); }, []);

  async function run() {
    if (!goal.trim() || running) return;
    setRunning(true); setError(""); setResult(null);
    try {
      if (!window.nexus) throw new Error("Agent runtime is available in the Nexus desktop app. Run npm run dev to launch it.");
      const next = await window.nexus.runAgent({ goal: goal.trim(), mode, provider });
      setResult(next); setHistory(items => [next, ...items].slice(0, 8));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The mission could not be started."); }
    finally { setRunning(false); }
  }

  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brandmark"><Sparkles size={18}/></div><span>Nexus</span></div>
      <nav>{nav.map(([Icon, label], index) => <button key={label} className={index === 0 ? "active" : ""}><Icon size={18}/><span>{label}</span>{index === 3 && <i>3</i>}</button>)}</nav>
      <div className="secure"><ShieldCheck size={18}/><div><strong>Local mode</strong><small>Data stays on this device</small></div></div>
      <div className="profile"><div className="avatar">A</div><div><strong>My workspace</strong><small>Administrator</small></div><ChevronRight size={16}/></div>
    </aside>

    <section className="workspace">
      <header><div><small>MY WORKSPACE</small><h1>Good morning <span>✦</span></h1><p>What should your AI workforce accomplish today?</p></div><div className="status"><span></span> All systems operational</div></header>

      <section className="composer glass">
        <div className="composerTop"><div className="orb"><Command size={24}/></div><textarea value={goal} onChange={e => setGoal(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) run(); }} placeholder="Describe a goal… e.g. Research 20 qualified SaaS leads in Germany and prepare personalized outreach"/></div>
        <div className="controls"><div><select value={mode} onChange={e => setMode(e.target.value)}><option value="approval">Approval required</option><option value="manual">Manual assistance</option><option value="autonomous">Autonomous planning</option></select><select value={provider} onChange={e => setProvider(e.target.value)}><option value="openrouter">OpenRouter</option><option value="groq">Groq</option><option value="mistral">Mistral</option><option value="nvidia">NVIDIA</option><option value="ollama">Ollama</option></select></div><button className="run" onClick={run} disabled={running || !goal.trim()}>{running ? <span className="spinner"/> : <Play size={16} fill="currentColor"/>}{running ? "Planning…" : "Start mission"}</button></div>
      </section>

      {error && <div className="notice error"><ShieldCheck size={20}/><div><strong>Action needed</strong><p>{error}</p></div></div>}
      {result && <section className="result glass"><div className="resultHead"><div><span className="eyebrow">MISSION PLAN</span><h2>{result.summary}</h2><p>{result.reasoningSummary}</p></div><span className={`pill ${result.status}`}>{result.status.replace("_", " ")}</span></div><div className="timeline">{result.actions.map((action, i) => <article key={action.id}><div className="step">{action.requiresApproval ? <ShieldCheck size={16}/> : <Check size={16}/>}</div><div><small>STEP {i + 1} · {action.tool}</small><h3>{action.title}</h3><p>{action.detail}</p></div>{action.requiresApproval && <span className="approval">Approval</span>}</article>)}</div></section>}

      <div className="sectionTitle"><div><h2>Your workforce</h2><p>Specialists coordinated by the central orchestrator</p></div><button>Manage agents <ChevronRight size={15}/></button></div>
      <section className="agentGrid">{agents.map((agent, i) => <article className="agent glass" key={agent.name}><div className={`agentIcon ${agent.color}`}><Bot size={23}/></div><div><h3>{agent.name}</h3><p>{agent.role}</p></div><span className="agentState"><i></i>{agent.state}</span><div className="meter"><span style={{width: `${84 - i * 13}%`}}/></div><small>{i ? "Standing by" : "Monitoring 3 systems"}</small></article>)}</section>

      <section className="lower"><div className="activityPanel glass"><div className="panelHead"><div><h2>Recent missions</h2><p>Local, private action history</p></div><Activity size={19}/></div>{history.length ? history.map(item => <div className="history" key={item.id}><div className="historyIcon"><Zap size={16}/></div><div><strong>{item.summary}</strong><small>{new Date(item.createdAt).toLocaleString()} · {item.provider}</small></div><span>{item.status.replace("_", " ")}</span></div>) : <div className="empty"><Sparkles size={26}/><strong>Your first mission starts here</strong><p>Plans and approvals will appear in this private timeline.</p></div>}</div>
        <div className="metrics glass"><div className="panelHead"><div><h2>Today</h2><p>Operational overview</p></div><CircleDollarSign size={19}/></div><div className="metric"><span>Tasks completed</span><strong>{history.filter(x => x.status === "completed").length}</strong></div><div className="metric"><span>Awaiting approval</span><strong>{history.filter(x => x.status === "awaiting_approval").length}</strong></div><div className="metric"><span>Active agents</span><strong>3</strong></div><div className="cost"><small>AI SPEND TODAY</small><strong>$0.00</strong><span>Budget protected</span></div></div>
      </section>
    </section>
  </main>;
}
