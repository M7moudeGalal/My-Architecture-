import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  SlidersHorizontal,
  RefreshCw,
  ArrowLeft,
  Gauge,
  ShieldCheck,
  CheckCircle2,
  Layers,
  Sparkles,
  ChevronRight,
  Info,
  Bot,
} from 'lucide-react';
import { useArchitecture } from '@/hooks/useArchitecture';
import { useConfigStore } from '@/store/configStore';
import { ArchitectureCanvas } from '@/components/architecture/ArchitectureCanvas';
import { GenerationExperience } from '@/components/architecture/GenerationExperience';
import { ScorePanel } from '@/components/architecture/ScorePanel';
import { ValidationPanel } from '@/components/architecture/ValidationPanel';
import { DecisionsPanel } from '@/components/architecture/DecisionsPanel';
import { AlternativesPanel } from '@/components/architecture/AlternativesPanel';
import { DiffPanel } from '@/components/architecture/DiffPanel';
import { NodeDetailPanel } from '@/components/architecture/NodeDetailPanel';
import { ModifyDrawer } from '@/components/architecture/ModifyDrawer';
import { GenoChatAssistant } from '@/components/architecture/GenoChatAssistant';
import { Button } from '@/components/ui/Button';
import { getProjectTypeLabel, formatConfigValue } from '@/utils/options';
import { cn } from '@/utils/cn';

type SidebarTab = 'score' | 'geno_chat' | 'validation' | 'decisions' | 'alternatives';

export function ArchitecturePage() {
  const navigate = useNavigate();
  const { config } = useConfigStore();
  const {
    result,
    graph,
    selectedNodeId,
    setSelectedNode,
    generationStage,
    generate,
    regenerate,
    isRegenerating,
    score,
    validation,
    diff,
  } = useArchitecture();

  const [modifyDrawerOpen, setModifyDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SidebarTab>('score');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // If user navigated directly and no architecture is generated yet, trigger generation
  useEffect(() => {
    if (generationStage === 'idle' && !result) {
      generate();
    }
  }, [generationStage, result, generate]);

  // If currently generating or not yet complete, show generation animation
  if (generationStage !== 'complete' || !graph) {
    return <GenerationExperience />;
  }

  const warningCount = validation?.warnings.length ?? 0;
  const conflictCount = validation?.conflicts.length ?? 0;
  const issuesCount = warningCount + conflictCount;

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-surface">
      {/* Top Action Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface-elevated px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/create')}
            className="text-content-secondary hover:text-content-primary"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Edit Requirements</span>
          </Button>

          <div className="h-4 w-px bg-border" />

          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold tracking-tight text-content-primary sm:text-base">
              {getProjectTypeLabel(config.projectType)} Architecture
            </h1>
            <span className="hidden rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-medium text-content-secondary sm:inline-block">
              {formatConfigValue(config.architecture)}
            </span>
          </div>

          <div className="hidden items-center gap-1.5 rounded-full border border-accent-500/30 bg-accent-500/10 px-2.5 py-0.5 text-xs font-semibold text-accent-500 md:flex">
            <ShieldCheck size={12} />
            <span>Assessment: {result?.assessment?.overall_status ?? 'Production Ready'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setActiveTab('geno_chat')}
            className="gap-1.5 border-accent-500/30 text-accent-500 bg-accent-500/10 hover:bg-accent-500/20"
          >
            <Bot size={14} className="animate-pulse" />
            <span>Chat with Geno</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setModifyDrawerOpen(true)}
            className="gap-1.5"
          >
            <SlidersHorizontal size={14} />
            <span>Modify</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => regenerate()}
            disabled={isRegenerating}
            className="gap-1.5"
          >
            <RefreshCw size={14} className={cn(isRegenerating && 'animate-spin')} />
            <span className="hidden sm:inline">Regenerate</span>
          </Button>
        </div>
      </header>

      {/* Main Workspace Area */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Center/Left: Interactive ReactFlow Canvas */}
        <main className="relative flex-1 bg-surface">
          <ArchitectureCanvas />

          {/* Node detail inspector drawer */}
          <AnimatePresence>
            {selectedNodeId && (
              <NodeDetailPanel onClose={() => setSelectedNode(null)} />
            )}
          </AnimatePresence>

          {/* Floating Diff Banner if diff exists */}
          {diff && (diff.added.length > 0 || diff.removed.length > 0 || diff.changed.length > 0) && (
            <div className="absolute left-4 top-16 z-20 max-w-sm">
              <DiffPanel />
            </div>
          )}
        </main>

        {/* Right Collapsible Inspector Dock */}
        <aside
          className={cn(
            'relative flex flex-col border-l border-border bg-surface-elevated transition-all duration-300 ease-in-out',
            isSidebarCollapsed ? 'w-12' : 'w-80 lg:w-[420px]',
          )}
        >
          {/* Collapse/Expand toggle tab */}
          <button
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
            aria-label={isSidebarCollapsed ? 'Expand inspector' : 'Collapse inspector'}
            className="absolute -left-3 top-4 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface-elevated text-content-muted shadow-sm hover:text-content-primary"
          >
            <ChevronRight
              size={14}
              className={cn('transition-transform duration-200', !isSidebarCollapsed && 'rotate-180')}
            />
          </button>

          {!isSidebarCollapsed ? (
            <div className="flex h-full flex-col">
              {/* Tab Navigation */}
              <div className="flex border-b border-border bg-surface-overlay/50 p-1.5 overflow-x-auto no-scrollbar">
                <button
                  onClick={() => setActiveTab('score')}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 px-2 text-xs font-medium transition-colors whitespace-nowrap',
                    activeTab === 'score'
                      ? 'bg-surface-elevated text-content-primary shadow-sm'
                      : 'text-content-muted hover:text-content-secondary',
                  )}
                >
                  <ShieldCheck size={13} />
                  <span>Assessment</span>
                </button>

                <button
                  onClick={() => setActiveTab('geno_chat')}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 px-2 text-xs font-semibold transition-colors whitespace-nowrap',
                    activeTab === 'geno_chat'
                      ? 'bg-accent-500/10 text-accent-500 border border-accent-500/30 shadow-sm'
                      : 'text-content-muted hover:text-accent-400',
                  )}
                >
                  <Bot size={13} className="text-accent-500" />
                  <span>Geno AI</span>
                </button>

                <button
                  onClick={() => setActiveTab('validation')}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 px-2 text-xs font-medium transition-colors whitespace-nowrap',
                    activeTab === 'validation'
                      ? 'bg-surface-elevated text-content-primary shadow-sm'
                      : 'text-content-muted hover:text-content-secondary',
                  )}
                >
                  <ShieldCheck size={13} />
                  <span>Validation</span>
                  {issuesCount > 0 && (
                    <span
                      className={cn(
                        'flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white',
                        conflictCount > 0 ? 'bg-error' : 'bg-warning',
                      )}
                    >
                      {issuesCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('decisions')}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 px-2 text-xs font-medium transition-colors whitespace-nowrap',
                    activeTab === 'decisions'
                      ? 'bg-surface-elevated text-content-primary shadow-sm'
                      : 'text-content-muted hover:text-content-secondary',
                  )}
                >
                  <CheckCircle2 size={13} />
                  <span>ADRs</span>
                </button>

                <button
                  onClick={() => setActiveTab('alternatives')}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 px-2 text-xs font-medium transition-colors whitespace-nowrap',
                    activeTab === 'alternatives'
                      ? 'bg-surface-elevated text-content-primary shadow-sm'
                      : 'text-content-muted hover:text-content-secondary',
                  )}
                >
                  <Layers size={13} />
                  <span>Tradeoffs</span>
                </button>
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                <AnimatePresence mode="wait">
                  {activeTab === 'score' && (
                    <motion.div
                      key="tab-score"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col gap-4"
                    >
                      <ScorePanel />
                      <div className="rounded-xl border border-border bg-surface p-4">
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-content-muted">
                          <Info size={12} />
                          <span>Quantified SLA Breakdown</span>
                        </div>
                        <p className="text-xs text-content-secondary leading-relaxed">
                          Scores are evaluated against high-concurrency benchmarks, zero-trust network boundaries, and multi-region fault tolerance.
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'geno_chat' && (
                    <motion.div
                      key="tab-geno-chat"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <GenoChatAssistant />
                    </motion.div>
                  )}

                  {activeTab === 'validation' && (
                    <motion.div
                      key="tab-validation"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ValidationPanel />
                    </motion.div>
                  )}

                  {activeTab === 'decisions' && (
                    <motion.div
                      key="tab-decisions"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <DecisionsPanel />
                    </motion.div>
                  )}

                  {activeTab === 'alternatives' && (
                    <motion.div
                      key="tab-alternatives"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <AlternativesPanel />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            /* Vertical icon dock when collapsed */
            <div className="flex h-full flex-col items-center gap-4 py-4">
              <button
                onClick={() => {
                  setIsSidebarCollapsed(false);
                  setActiveTab('score');
                }}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                  activeTab === 'score'
                    ? 'bg-surface-overlay text-accent-500'
                    : 'text-content-muted hover:text-content-primary',
                )}
                title="Score"
              >
                <Gauge size={16} />
              </button>

              <button
                onClick={() => {
                  setIsSidebarCollapsed(false);
                  setActiveTab('geno_chat');
                }}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                  activeTab === 'geno_chat'
                    ? 'bg-accent-500/20 text-accent-500'
                    : 'text-accent-400 hover:text-accent-300',
                )}
                title="Chat with Geno AI"
              >
                <Bot size={16} />
              </button>

              <button
                onClick={() => {
                  setIsSidebarCollapsed(false);
                  setActiveTab('validation');
                }}
                className={cn(
                  'relative flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                  activeTab === 'validation'
                    ? 'bg-surface-overlay text-accent-500'
                    : 'text-content-muted hover:text-content-primary',
                )}
                title="Validation"
              >
                <ShieldCheck size={16} />
                {issuesCount > 0 && (
                  <span
                    className={cn(
                      'absolute -right-1 -top-1 h-2 w-2 rounded-full',
                      conflictCount > 0 ? 'bg-error' : 'bg-warning',
                    )}
                  />
                )}
              </button>

              <button
                onClick={() => {
                  setIsSidebarCollapsed(false);
                  setActiveTab('decisions');
                }}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                  activeTab === 'decisions'
                    ? 'bg-surface-overlay text-accent-500'
                    : 'text-content-muted hover:text-content-primary',
                )}
                title="Decisions"
              >
                <CheckCircle2 size={16} />
              </button>

              <button
                onClick={() => {
                  setIsSidebarCollapsed(false);
                  setActiveTab('alternatives');
                }}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                  activeTab === 'alternatives'
                    ? 'bg-surface-overlay text-accent-500'
                    : 'text-content-muted hover:text-content-primary',
                )}
                title="Tradeoffs"
              >
                <Layers size={16} />
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Modify Drawer (Slide-out) */}
      <ModifyDrawer
        open={modifyDrawerOpen}
        onClose={() => setModifyDrawerOpen(false)}
      />
    </div>
  );
}
