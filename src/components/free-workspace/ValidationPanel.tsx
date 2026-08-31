import { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Info,
  CheckCircle2,
  X,
  Sparkles,
  Layers,
  Activity,
  Zap,
  RefreshCw,
  Search,
  ExternalLink,
} from 'lucide-react';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { useReactFlow } from 'reactflow';
import { cn } from '@/utils/cn';
import api from '@/services/api';
import type { ValidationIssue, ArchitectureStatus } from '@/utils/logicalValidation';

interface ValidationPanelProps {
  onClose: () => void;
}

const STATUS_CONFIG: Record<
  ArchitectureStatus,
  { label: string; bg: string; border: string; text: string; icon: typeof ShieldCheck }
> = {
  ARCHITECTURALLY_SOUND: {
    label: 'Architecturally Sound',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400',
    icon: ShieldCheck,
  },
  WARNINGS: {
    label: 'Warnings',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    text: 'text-amber-400',
    icon: AlertTriangle,
  },
  HIGH_RISK: {
    label: 'High Risk Issues',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/30',
    text: 'text-rose-400',
    icon: ShieldAlert,
  },
  BLOCKED: {
    label: 'Blocked Connections',
    bg: 'bg-rose-950/40',
    border: 'border-rose-500/50',
    text: 'text-rose-300',
    icon: ShieldAlert,
  },
  INSUFFICIENT_INFORMATION: {
    label: 'Insufficient Information',
    bg: 'bg-surface-card',
    border: 'border-border',
    text: 'text-content-tertiary',
    icon: Info,
  },
};

export function ValidationPanel({ onClose }: ValidationPanelProps) {
  const [activeTab, setActiveTab] = useState<'issues' | 'patterns' | 'simulation'>('issues');
  const [simTarget, setSimTarget] = useState('');
  const [simResult, setSimResult] = useState<any>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const validationResult = useFreeWorkspaceStore((s) => s.validationResult);
  const validateCurrentGraph = useFreeWorkspaceStore((s) => s.validateCurrentGraph);
  const setSelectedNodes = useFreeWorkspaceStore((s) => s.setSelectedNodes);
  const setSelectedEdges = useFreeWorkspaceStore((s) => s.setSelectedEdges);
  const doc = useFreeWorkspaceStore((s) => s.doc);
  const applyQuickFix = useFreeWorkspaceStore((s) => s.applyQuickFix);

  const { fitView } = useReactFlow();

  const status = validationResult?.status || 'INSUFFICIENT_INFORMATION';
  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.INSUFFICIENT_INFORMATION;
  const StatusIcon = statusCfg.icon;

  const handleIssueClick = (issue: ValidationIssue) => {
    if (issue.affected_nodes.length > 0) {
      setSelectedNodes(issue.affected_nodes);
      fitView({
        nodes: issue.affected_nodes.map((id) => ({ id } as any)),
        padding: 0.4,
        duration: 400,
      });
    }
    if (issue.affected_edges.length > 0) {
      setSelectedEdges(issue.affected_edges);
    }
  };

  const runFailureSimulation = async () => {
    if (!simTarget.trim()) return;
    setIsSimulating(true);
    try {
      const data = await api.simulateFailure(simTarget, doc.nodes, doc.edges);
      if (data) {
        setSimResult(data as any);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="flex h-full w-96 flex-col border-l border-border bg-surface-elevated/90 backdrop-blur-md shadow-2xl animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border p-3.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <ShieldCheck size={16} />
          </div>
          <div>
            <h3 className="text-xs font-bold text-content-primary uppercase tracking-wider">
              Logical Validation
            </h3>
            <p className="text-[10px] text-content-tertiary">Deterministic Architecture Rules</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => validateCurrentGraph()}
            title="Re-analyze Graph"
            className="rounded p-1.5 text-content-tertiary hover:bg-surface hover:text-content-primary transition-all"
          >
            <RefreshCw size={13} />
          </button>
          <button
            onClick={onClose}
            className="rounded p-1.5 text-content-tertiary hover:bg-surface hover:text-content-primary transition-all"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Qualitative Architecture Status Badge */}
      <div className="p-3 border-b border-border">
        <div
          className={cn(
            'flex items-center justify-between rounded-xl border p-3 shadow-sm',
            statusCfg.bg,
            statusCfg.border
          )}
        >
          <div className="flex items-center gap-2.5">
            <StatusIcon size={18} className={statusCfg.text} />
            <div>
              <div className={cn('text-xs font-bold', statusCfg.text)}>{statusCfg.label}</div>
              <div className="text-[10px] text-content-tertiary">
                {validationResult?.summary?.total_issues === 0
                  ? 'All connections and patterns verified'
                  : `${validationResult?.summary?.total_issues || 0} issues detected across ${doc.nodes.length} components`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border bg-surface-inset/50">
        <button
          onClick={() => setActiveTab('issues')}
          className={cn(
            'flex-1 py-2 text-xs font-semibold border-b-2 transition-all',
            activeTab === 'issues'
              ? 'border-cyan-400 text-cyan-300 bg-surface'
              : 'border-transparent text-content-tertiary hover:text-content-secondary'
          )}
        >
          Issues ({validationResult?.issues?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('patterns')}
          className={cn(
            'flex-1 py-2 text-xs font-semibold border-b-2 transition-all',
            activeTab === 'patterns'
              ? 'border-cyan-400 text-cyan-300 bg-surface'
              : 'border-transparent text-content-tertiary hover:text-content-secondary'
          )}
        >
          Patterns ({validationResult?.detected_patterns?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('simulation')}
          className={cn(
            'flex-1 py-2 text-xs font-semibold border-b-2 transition-all',
            activeTab === 'simulation'
              ? 'border-cyan-400 text-cyan-300 bg-surface'
              : 'border-transparent text-content-tertiary hover:text-content-secondary'
          )}
        >
          Simulations
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {activeTab === 'issues' && (
          <>
            {validationResult?.issues && validationResult.issues.length > 0 ? (
              validationResult.issues.map((issue, idx) => {
                const isBlocked = issue.severity === 'BLOCKED';
                const isHighRisk = issue.severity === 'HIGH_RISK';
                const isWarning = issue.severity === 'WARNING';

                return (
                  <div
                    key={idx}
                    onClick={() => handleIssueClick(issue)}
                    className={cn(
                      'group cursor-pointer rounded-xl border p-3 shadow-sm transition-all hover:border-cyan-400 hover:shadow-md',
                      isBlocked
                        ? 'border-rose-500/30 bg-rose-950/20'
                        : isHighRisk
                        ? 'border-rose-500/20 bg-rose-950/10'
                        : isWarning
                        ? 'border-amber-500/20 bg-amber-950/10'
                        : 'border-border bg-surface-inset'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {isBlocked || isHighRisk ? (
                          <ShieldAlert size={14} className="text-rose-400 shrink-0" />
                        ) : isWarning ? (
                          <AlertTriangle size={14} className="text-amber-400 shrink-0" />
                        ) : (
                          <Info size={14} className="text-cyan-400 shrink-0" />
                        )}
                        <span className="text-xs font-bold text-content-primary truncate">
                          {issue.title}
                        </span>
                      </div>
                      <span className="rounded bg-surface px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-content-tertiary border border-border shrink-0">
                        {issue.rule_id}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[11px] leading-relaxed text-content-secondary">
                      {issue.reason}
                    </p>

                    <div className="mt-2 text-[10px] text-cyan-400/90 font-medium">
                      💡 {issue.recommendation}
                    </div>

                    {issue.quick_fix && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          applyQuickFix(issue.quick_fix!, issue.affected_nodes[0], issue.affected_nodes[1]);
                        }}
                        className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-[11px] font-bold text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 transition-all"
                      >
                        <Sparkles size={12} />
                        <span>Quick Fix: {issue.quick_fix.label}</span>
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center text-content-tertiary">
                <CheckCircle2 size={32} className="mb-2 text-emerald-400" />
                <p className="text-xs font-bold text-content-primary">No Violations Found</p>
                <p className="mt-1 text-[11px] text-content-tertiary">
                  All active connections, protocols, and security boundaries adhere to logical architecture rules.
                </p>
              </div>
            )}
          </>
        )}

        {activeTab === 'patterns' && (
          <div className="space-y-2">
            {validationResult?.detected_patterns && validationResult.detected_patterns.length > 0 ? (
              validationResult.detected_patterns.map((p, idx) => (
                <div key={idx} className="rounded-xl border border-border bg-surface-inset p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-content-primary">{p.name}</span>
                    <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase text-cyan-400 border border-cyan-500/20">
                      {p.confidence} Confidence
                    </span>
                  </div>
                  <p className="text-[11px] text-content-secondary">{p.description}</p>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-content-tertiary">
                Add more components to identify known architectural patterns.
              </div>
            )}
          </div>
        )}

        {activeTab === 'simulation' && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-border bg-surface-inset p-3 space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                Outage Blast Radius Simulation
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={simTarget}
                  onChange={(e) => setSimTarget(e.target.value)}
                  placeholder="e.g. Redis / PostgreSQL / Auth"
                  className="flex-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-content-primary outline-none focus:border-cyan-400"
                />
                <button
                  onClick={runFailureSimulation}
                  disabled={isSimulating}
                  className="rounded-lg bg-cyan-500/20 px-3 py-1 font-bold text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30"
                >
                  {isSimulating ? 'Tracing...' : 'Simulate'}
                </button>
              </div>
            </div>

            {simResult && (
              <div className="rounded-xl border border-border bg-surface-inset p-3 space-y-2 animate-in fade-in">
                <div className="font-bold text-content-primary">
                  Simulation: {simResult.target_component}
                </div>
                <p className="text-[11px] text-content-secondary">{simResult.explanation}</p>
                {simResult.affected_components?.length > 0 && (
                  <div className="text-[10px] text-content-tertiary">
                    <span className="font-semibold text-content-primary">Affected Services: </span>
                    {simResult.affected_components.join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
