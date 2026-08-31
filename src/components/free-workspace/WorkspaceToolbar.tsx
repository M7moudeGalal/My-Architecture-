import { useState, useRef, useEffect } from 'react';
import { useReactFlow } from 'reactflow';
import {
  Undo2,
  Redo2,
  Maximize2,
  Grid,
  Magnet,
  Download,
  Sparkles,
  Layers,
  Share2,
  FileCode2,
  Trash2,
  Copy,
  Plus,
  ChevronDown,
  LayoutGrid,
  Bot,
  ArrowRightLeft,
  Search,
  Check,
  FolderOpen,
  Edit2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalJustifyStart,
  AlignHorizontalDistributeCenter,
  AlignVerticalDistributeCenter,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { useToastStore } from '@/store/toastStore';
import { cn } from '@/utils/cn';

export function WorkspaceToolbar() {
  const { fitView, zoomIn, zoomOut } = useReactFlow();
  const addToast = useToastStore((s) => s.addToast);

  const doc = useFreeWorkspaceStore((s) => s.doc);
  const workspaces = useFreeWorkspaceStore((s) => s.workspaces);
  const activeWorkspaceId = useFreeWorkspaceStore((s) => s.activeWorkspaceId);
  const createWorkspace = useFreeWorkspaceStore((s) => s.createWorkspace);
  const switchWorkspace = useFreeWorkspaceStore((s) => s.switchWorkspace);
  const renameWorkspace = useFreeWorkspaceStore((s) => s.renameWorkspace);
  const clearCanvas = useFreeWorkspaceStore((s) => s.clearCanvas);
  const undo = useFreeWorkspaceStore((s) => s.undo);
  const redo = useFreeWorkspaceStore((s) => s.redo);
  const past = useFreeWorkspaceStore((s) => s.past);
  const future = useFreeWorkspaceStore((s) => s.future);

  const gridSnap = useFreeWorkspaceStore((s) => s.gridSnap);
  const setGridSnap = useFreeWorkspaceStore((s) => s.setGridSnap);
  const showGrid = useFreeWorkspaceStore((s) => s.showGrid);
  const setShowGrid = useFreeWorkspaceStore((s) => s.setShowGrid);

  const alignSelected = useFreeWorkspaceStore((s) => s.alignSelected);
  const distributeSelected = useFreeWorkspaceStore((s) => s.distributeSelected);
  const selectedNodeIds = useFreeWorkspaceStore((s) => s.selectedNodeIds);

  const validationResult = useFreeWorkspaceStore((s) => s.validationResult);
  const validationMode = useFreeWorkspaceStore((s) => s.validationMode);
  const setValidationMode = useFreeWorkspaceStore((s) => s.setValidationMode);
  const isValidationPanelOpen = useFreeWorkspaceStore((s) => s.isValidationPanelOpen);
  const setValidationPanelOpen = useFreeWorkspaceStore((s) => s.setValidationPanelOpen);

  const setTemplatesModalOpen = useFreeWorkspaceStore((s) => s.setTemplatesModalOpen);
  const setExportModalOpen = useFreeWorkspaceStore((s) => s.setExportModalOpen);
  const setGenoDrawerOpen = useFreeWorkspaceStore((s) => s.setGenoDrawerOpen);
  const setConvertModalOpen = useFreeWorkspaceStore((s) => s.setConvertModalOpen);
  const setCommandPaletteOpen = useFreeWorkspaceStore((s) => s.setCommandPaletteOpen);

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(doc.name);
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  const [isAlignMenuOpen, setIsAlignMenuOpen] = useState(false);

  useEffect(() => {
    setTitleInput(doc.name);
  }, [doc.name]);

  const handleTitleSubmit = () => {
    setIsEditingTitle(false);
    if (titleInput.trim()) {
      renameWorkspace(activeWorkspaceId, titleInput.trim());
      addToast('info', `Renamed workspace to "${titleInput.trim()}"`);
    }
  };

  return (
    <div className="flex h-12 w-full items-center justify-between border-b border-border bg-surface-elevated/90 px-3 backdrop-blur-md">
      {/* Left: Workspace Selector & Name */}
      <div className="flex items-center gap-2">
        <div className="relative">
          <button
            onClick={() => setIsWorkspaceMenuOpen(!isWorkspaceMenuOpen)}
            className="flex items-center gap-1.5 rounded-lg border border-border/80 bg-surface-card px-2.5 py-1 text-xs font-semibold text-content-primary hover:border-cyan-500/50"
          >
            <FolderOpen size={13} className="text-cyan-400" />
            <span className="max-w-[140px] truncate">{doc.name}</span>
            <ChevronDown size={12} className="text-content-tertiary" />
          </button>

          {/* Workspace Dropdown */}
          {isWorkspaceMenuOpen && (
            <div className="absolute left-0 top-full z-50 mt-1 w-56 rounded-xl border border-border bg-surface-elevated p-1.5 shadow-2xl backdrop-blur-md">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
                My Workspaces
              </div>
              <div className="max-h-48 overflow-y-auto space-y-0.5">
                {workspaces.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => {
                      switchWorkspace(w.id);
                      setIsWorkspaceMenuOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs text-left transition-all',
                      w.id === activeWorkspaceId
                        ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                        : 'text-content-secondary hover:bg-white/5'
                    )}
                  >
                    <span className="truncate">{w.name}</span>
                    {w.id === activeWorkspaceId && <Check size={12} className="text-cyan-400" />}
                  </button>
                ))}
              </div>
              <div className="mt-1 border-t border-border/50 pt-1">
                <button
                  onClick={() => {
                    createWorkspace('Untitled Architecture');
                    setIsWorkspaceMenuOpen(false);
                    addToast('success', 'Created new workspace');
                  }}
                  className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-cyan-400 hover:bg-cyan-500/10 font-medium"
                >
                  <Plus size={12} />
                  <span>New Workspace</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Inline Rename Trigger */}
        {isEditingTitle ? (
          <input
            autoFocus
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleTitleSubmit();
              if (e.key === 'Escape') {
                setTitleInput(doc.name);
                setIsEditingTitle(false);
              }
            }}
            className="rounded-lg border border-cyan-400 bg-surface-inset px-2.5 py-0.5 text-xs text-content-primary outline-none focus:ring-1 focus:ring-cyan-400/50"
          />
        ) : (
          <button
            onClick={() => setIsEditingTitle(true)}
            title="Click to rename workspace"
            className="rounded-lg p-1 text-content-tertiary hover:bg-surface-elevated hover:text-content-primary transition-all"
          >
            <Edit2 size={12} />
          </button>
        )}
      </div>

      {/* Center: Quick Toolbar Actions */}
      <div className="flex items-center gap-1">
        {/* Undo / Redo */}
        <button
          onClick={() => {
            if (undo()) addToast('info', 'Undo (ctrl+z)');
          }}
          disabled={past.length === 0}
          title="Undo (ctrl+z)"
          className="rounded-lg p-1.5 text-content-secondary hover:bg-white/10 hover:text-content-primary disabled:opacity-40"
        >
          <Undo2 size={14} />
        </button>

        <button
          onClick={() => {
            if (redo()) addToast('info', 'Redo (ctrl+y)');
          }}
          disabled={future.length === 0}
          title="Redo (ctrl+y)"
          className="rounded-lg p-1.5 text-content-secondary hover:bg-white/10 hover:text-content-primary disabled:opacity-40"
        >
          <Redo2 size={14} />
        </button>

        <div className="mx-1 h-4 w-px bg-border" />

        {/* Zoom & Fit Canvas */}
        <button
          onClick={() => zoomIn()}
          title="Zoom In"
          className="rounded-lg p-1.5 text-content-secondary hover:bg-white/10 hover:text-content-primary"
        >
          <Plus size={14} />
        </button>

        <button
          onClick={() => zoomOut()}
          title="Zoom Out"
          className="rounded-lg p-1.5 text-content-secondary hover:bg-white/10 hover:text-content-primary"
        >
          <div className="h-0.5 w-3 bg-current rounded" />
        </button>

        <button
          onClick={() => fitView({ padding: 0.2, duration: 400 })}
          title="Fit View (F)"
          className="rounded-lg p-1.5 text-content-secondary hover:bg-white/10 hover:text-content-primary"
        >
          <Maximize2 size={14} />
        </button>

        <div className="mx-1 h-4 w-px bg-border" />

        {/* Grid & Snap */}
        <button
          onClick={() => setShowGrid(!showGrid)}
          title={`Toggle Grid (G) - ${showGrid ? 'On' : 'Off'}`}
          className={cn(
            'rounded-lg p-1.5 transition-all',
            showGrid ? 'bg-cyan-500/20 text-cyan-300' : 'text-content-tertiary hover:bg-white/10'
          )}
        >
          <Grid size={14} />
        </button>

        <button
          onClick={() => setGridSnap(!gridSnap)}
          title={`Snap to Grid - ${gridSnap ? 'Enabled' : 'Disabled'}`}
          className={cn(
            'rounded-lg p-1.5 transition-all',
            gridSnap ? 'bg-cyan-500/20 text-cyan-300' : 'text-content-tertiary hover:bg-white/10'
          )}
        >
          <Magnet size={14} />
        </button>

        {/* Alignment Dropdown (Active when 2+ items selected) */}
        {selectedNodeIds.length >= 2 && (
          <div className="relative">
            <button
              onClick={() => setIsAlignMenuOpen(!isAlignMenuOpen)}
              title="Align Selected Elements"
              className="flex items-center gap-1 rounded-lg bg-cyan-950/60 px-2 py-1 text-xs font-semibold text-cyan-300 border border-cyan-500/40"
            >
              <AlignLeft size={13} />
              <span>Align</span>
              <ChevronDown size={11} />
            </button>

            {isAlignMenuOpen && (
              <div className="absolute left-0 top-full z-50 mt-1 w-44 rounded-xl border border-border bg-surface-elevated p-1.5 shadow-2xl backdrop-blur-md">
                <button
                  onClick={() => {
                    alignSelected('left');
                    setIsAlignMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2 py-1 text-xs text-content-secondary hover:bg-white/5"
                >
                  <AlignLeft size={12} />
                  <span>Align Left</span>
                </button>
                <button
                  onClick={() => {
                    alignSelected('center');
                    setIsAlignMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2 py-1 text-xs text-content-secondary hover:bg-white/5"
                >
                  <AlignCenter size={12} />
                  <span>Align Center</span>
                </button>
                <button
                  onClick={() => {
                    alignSelected('right');
                    setIsAlignMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2 py-1 text-xs text-content-secondary hover:bg-white/5"
                >
                  <AlignRight size={12} />
                  <span>Align Right</span>
                </button>
                <button
                  onClick={() => {
                    alignSelected('top');
                    setIsAlignMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2 py-1 text-xs text-content-secondary hover:bg-white/5"
                >
                  <AlignVerticalJustifyStart size={12} />
                  <span>Align Top</span>
                </button>
                <div className="my-1 border-t border-border/50" />
                <button
                  onClick={() => {
                    distributeSelected('horizontal');
                    setIsAlignMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2 py-1 text-xs text-content-secondary hover:bg-white/5"
                >
                  <AlignHorizontalDistributeCenter size={12} />
                  <span>Distribute Horizontally</span>
                </button>
                <button
                  onClick={() => {
                    distributeSelected('vertical');
                    setIsAlignMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2 py-1 text-xs text-content-secondary hover:bg-white/5"
                >
                  <AlignVerticalDistributeCenter size={12} />
                  <span>Distribute Vertically</span>
                </button>
              </div>
            )}
          </div>
        )}

        <div className="mx-1 h-4 w-px bg-border" />

        {/* Starter Templates */}
        <button
          onClick={() => setTemplatesModalOpen(true)}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-surface-card px-2.5 py-1 text-xs font-semibold text-content-secondary hover:border-cyan-500/50 hover:text-content-primary"
        >
          <LayoutGrid size={13} className="text-cyan-400" />
          <span className="hidden sm:inline">Templates</span>
        </button>

        {/* Command Palette */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          title="Command Palette (ctrl+k)"
          className="flex items-center gap-1 rounded-lg border border-border bg-surface-card px-2 py-1 text-[11px] text-content-tertiary hover:border-cyan-500/50 hover:text-content-secondary"
        >
          <Search size={12} />
          <span className="hidden md:inline">ctrl+k</span>
        </button>
      </div>

      {/* Right: Architecture Status, Validation, AI & Export */}
      <div className="flex items-center gap-2">
        {/* Architecture Status Badge */}
        {(() => {
          const status = validationResult?.status || 'INSUFFICIENT_INFORMATION';
          const issueCount = validationResult?.summary?.total_issues || 0;
          const blockedCount = validationResult?.summary?.blocked_count || 0;
          const highRiskCount = validationResult?.summary?.high_risk_count || 0;
          const warningCount = validationResult?.summary?.warning_count || 0;

          let badgeColor = 'bg-surface-inset border-border text-content-tertiary';
          let statusText = 'Validation';
          let icon = <ShieldCheck size={13} className="text-emerald-400" />;

          if (status === 'BLOCKED' || blockedCount > 0) {
            badgeColor = 'bg-rose-950/60 border-rose-500/50 text-rose-300';
            statusText = `Blocked (${blockedCount})`;
            icon = <ShieldAlert size={13} className="text-rose-400 animate-pulse" />;
          } else if (status === 'HIGH_RISK' || highRiskCount > 0) {
            badgeColor = 'bg-rose-950/40 border-rose-500/40 text-rose-300';
            statusText = `High Risk (${highRiskCount})`;
            icon = <ShieldAlert size={13} className="text-rose-400" />;
          } else if (status === 'WARNINGS' || warningCount > 0) {
            badgeColor = 'bg-amber-950/40 border-amber-500/40 text-amber-300';
            statusText = `Warnings (${warningCount})`;
            icon = <AlertTriangle size={13} className="text-amber-400" />;
          } else if (status === 'ARCHITECTURALLY_SOUND') {
            badgeColor = 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300';
            statusText = 'Sound';
            icon = <ShieldCheck size={13} className="text-emerald-400" />;
          }

          return (
            <button
              onClick={() => setValidationPanelOpen(!isValidationPanelOpen)}
              title="Click to view Logical Architecture Validation Panel"
              className={cn(
                'flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition-all hover:scale-105 shadow-sm',
                badgeColor,
                isValidationPanelOpen && 'ring-2 ring-cyan-400'
              )}
            >
              {icon}
              <span className="hidden sm:inline">{statusText}</span>
            </button>
          );
        })()}

        {/* Validation Mode Selector */}
        <select
          value={validationMode}
          onChange={(e) => setValidationMode(e.target.value as any)}
          title="Architecture Validation Mode"
          className="hidden md:block rounded-lg border border-border bg-surface-inset px-2 py-1 text-[11px] font-semibold text-content-secondary outline-none focus:border-cyan-400"
        >
          <option value="ON_CONNECT" className="bg-surface-elevated text-content-primary">Mode: On Connect</option>
          <option value="FULL_ANALYSIS" className="bg-surface-elevated text-content-primary">Mode: Full Analysis</option>
          <option value="OFF" className="bg-surface-elevated text-content-primary">Mode: Off (Sketch)</option>
        </select>

        {/* Ask Geno Review */}
        <button
          onClick={() => setGenoDrawerOpen(true)}
          className="flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/50 px-2.5 py-1 text-xs font-semibold text-cyan-300 shadow hover:bg-cyan-900/60 transition-all"
        >
          <Bot size={13} className="text-cyan-400" />
          <span className="hidden sm:inline">Geno Review</span>
        </button>

        {/* Convert to Architecture */}
        <button
          onClick={() => setConvertModalOpen(true)}
          title="Convert to Canonical Architecture State"
          className="flex items-center gap-1.5 rounded-lg border border-border bg-surface-card px-2.5 py-1 text-xs font-semibold text-content-secondary hover:border-cyan-500/50 hover:text-content-primary transition-all"
        >
          <ArrowRightLeft size={13} className="text-cyan-400" />
          <span className="hidden lg:inline">Convert</span>
        </button>

        {/* Export Dialog */}
        <button
          onClick={() => setExportModalOpen(true)}
          className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1 text-xs font-semibold text-white shadow hover:opacity-90 transition-all"
        >
          <Download size={13} />
          <span>Export</span>
        </button>
      </div>
    </div>
  );
}
