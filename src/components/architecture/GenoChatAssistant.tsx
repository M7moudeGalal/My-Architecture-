import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Send,
  Sparkles,
  RefreshCw,
  Sliders,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Trash2,
  PlusCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useConfigStore } from '@/store/configStore';
import { useArchitectureStore } from '@/store/architectureStore';
import { useToastStore } from '@/store/toastStore';
import api from '@/services';
import type { ArchitectureGraph, ProjectConfig } from '@/types/architecture';

interface ChatMessage {
  id: string;
  sender: 'user' | 'geno';
  text: string;
  timestamp: string;
  updatedGraph?: ArchitectureGraph;
  updatedConfig?: ProjectConfig;
  changes?: string[];
  applied?: boolean;
}

const QUICK_PROMPTS = [
  { label: '⚡ Scalability Evidence', icon: TrendingUp, prompt: 'Can you explain the concrete scalability evidence and bottlenecks for this architecture?' },
  { label: '🚀 Performance Evidence', icon: Zap, prompt: 'What is the performance evidence and latency profile for this system?' },
  { label: '🛡️ Security Evidence', icon: ShieldCheck, prompt: 'Explain the security evidence, token validation, and network isolation.' },
  { label: '💰 Cost Evidence', icon: DollarSign, prompt: 'Explain the cost efficiency evidence and infrastructure spend.' },
  { label: '📋 Full Evidence Audit', icon: Sparkles, prompt: 'Provide a complete evidence-based architectural audit across all 6 categories.' },
  { label: '🗑️ Remove EKS', icon: Trash2, prompt: 'Can you remove the EKS cluster and use serverless containers?' },
  { label: '➕ Add Payment Service', icon: PlusCircle, prompt: 'Can you add a Payment Processing microservice?' },
  { label: '⚡ Add Redis Cache', icon: Zap, prompt: 'Can you add a Redis in-memory cache to reduce database latency?' },
];

export function GenoChatAssistant() {
  const { config, updateConfig, setConfig } = useConfigStore();
  const { result, setResult, setGraph, applyGenoChatUpdate } = useArchitectureStore();
  const addToast = useToastStore((s) => s.addToast);

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'geno',
      text: `👋 **Hello! I am Geno AI, your Principal Systems Architect.**\n\nI synthesized your **${config.architecture.replace('_', ' ').toUpperCase()}** system on **${config.cloud.toUpperCase()}** (Assessment Status: **${result?.assessment?.overall_status ?? 'Production Ready'}**).\n\nYou have full operational control: Ask me for concrete architectural evidence across any category, or tell me to **add**, **remove**, or **update** any component on your canvas live!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await api.chatWithGeno(query, config, result?.graph);

      const genoMsg: ChatMessage = {
        id: `geno-${Date.now()}`,
        sender: 'geno',
        text: response.answer || response.reasoning || 'Geno AI evaluated your architecture.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        updatedGraph: response.updated_graph,
        updatedConfig: response.updated_config,
        changes: response.architecture_changes,
      };

      setMessages((prev) => [...prev, genoMsg]);

      // If Geno returned updated architecture config or graph, automatically apply full sync
      if (response.updated_config || response.updated_graph) {
        if (response.updated_config) {
          updateConfig(response.updated_config);
          setConfig(response.updated_config);
        }
        if (response.updated_graph) {
          setGraph(response.updated_graph);
        }
        applyGenoChatUpdate({
          updated_graph: response.updated_graph,
          updated_config: response.updated_config,
          diff: response.diff,
        });

        if (response.architecture_changes && response.architecture_changes.length > 0) {
          addToast('success', `Geno AI updated workspace: ${response.architecture_changes.join(', ')}`);
        }
      } else if (response.warnings && response.warnings.length > 0 && response.warnings[0].includes('not found')) {
        addToast('warning', response.warnings[0]);
      }
    } catch (err) {
      console.warn('Geno Chat fallback:', err);
      const fallbackMsg: ChatMessage = {
        id: `geno-${Date.now()}`,
        sender: 'geno',
        text: `### ⚡ Architectural Guidance\n\nFor your **${config.architecture.replace('_', ' ').toUpperCase()}** setup on **${config.cloud.toUpperCase()}**:\n- **Read Optimization:** Add Redis or Dragonfly cache with key TTLs.\n- **Write Optimization:** Configure connection pooling with PgBouncer.\n- **Resilience:** Implement exponential backoff retries with circuit breakers.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[520px] rounded-2xl border border-border bg-surface-elevated overflow-hidden shadow-xl">
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-500/10 text-accent-500 shadow-[0_0_10px_rgba(6,182,212,0.25)]">
            <Bot size={18} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-content-primary">Geno AI Architecture Copilot</span>
              <span className="h-1.5 w-1.5 rounded-full bg-success animate-ping" />
            </div>
            <p className="text-[10px] text-content-muted">Full Workspace Control: Add / Delete / Modify Nodes</p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[10px] font-mono text-accent-500 bg-accent-500/10 px-2 py-0.5 rounded-md">
          <Sparkles size={11} />
          <span>Active</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar bg-surface/40">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] text-content-muted">
              <span>{msg.sender === 'user' ? 'You' : 'Geno AI'}</span>
              <span>•</span>
              <span>{msg.timestamp}</span>
            </div>

            <div
              className={`max-w-[92%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-accent-500 text-white rounded-tr-sm shadow-md'
                  : 'bg-surface-elevated border border-border/80 text-content-primary rounded-tl-sm shadow-sm'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>

              {msg.changes && msg.changes.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-border/60 flex items-center gap-1.5 text-[11px] font-medium text-success">
                  <CheckCircle2 size={13} />
                  <span>Workspace updated: {msg.changes.join(', ')}</span>
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 p-3 rounded-2xl bg-surface-elevated border border-border text-xs text-content-muted w-fit"
          >
            <RefreshCw size={14} className="animate-spin text-accent-500" />
            <span>Geno AI is executing your architectural changes...</span>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Pills */}
      <div className="px-3 py-2 border-t border-border/60 bg-surface/80 overflow-x-auto flex items-center gap-1.5 no-scrollbar">
        {QUICK_PROMPTS.map((qp, idx) => {
          const Icon = qp.icon;
          return (
            <button
              key={idx}
              disabled={isLoading}
              onClick={() => handleSendMessage(qp.prompt)}
              className="flex items-center gap-1 shrink-0 rounded-full border border-border/80 bg-surface-elevated px-2.5 py-1 text-[11px] font-medium text-content-secondary hover:border-accent-500/50 hover:bg-accent-500/10 hover:text-accent-500 transition-all duration-150 disabled:opacity-50"
            >
              <Icon size={11} className="text-accent-500" />
              <span>{qp.label}</span>
            </button>
          );
        })}
      </div>

      {/* Message Input Box */}
      <div className="border-t border-border bg-surface p-3 flex items-center gap-2">
        <input
          type="text"
          value={inputMessage}
          disabled={isLoading}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask Geno anything or give a command (e.g. 'remove EKS', 'add payment service')..."
          className="flex-1 rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-xs font-medium text-content-primary placeholder:text-content-muted focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500/50 disabled:opacity-50"
        />

        <Button
          size="sm"
          disabled={!inputMessage.trim() || isLoading}
          onClick={() => handleSendMessage()}
          className="gap-1.5 shrink-0 px-3.5"
        >
          <Send size={13} />
          <span className="hidden sm:inline">Ask Geno</span>
        </Button>
      </div>
    </div>
  );
}
