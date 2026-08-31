import { useState, useEffect } from 'react';
import { useReactFlow } from 'reactflow';
import {
  Search,
  Plus,
  Maximize2,
  Undo2,
  Redo2,
  Download,
  Bot,
  Layers,
  LayoutGrid,
  Trash2,
  Copy,
  FolderPlus,
  ArrowRightLeft,
  X,
} from 'lucide-react';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { useToastStore } from '@/store/toastStore';
import { ALL_CATALOG_ITEMS } from '@/utils/freeWorkspaceCatalog';

export function CommandPalette() {
  const { fitView } = useReactFlow();
  const addToast = useToastStore((s) => s.addToast);

  const isOpen = useFreeWorkspaceStore((s) => s.isCommandPaletteOpen);
  const setIsOpen = useFreeWorkspaceStore((s) => s.setCommandPaletteOpen);
  const undo = useFreeWorkspaceStore((s) => s.undo);
  const redo = useFreeWorkspaceStore((s) => s.redo);
  const addNode = useFreeWorkspaceStore((s) => s.addNode);
  const clearCanvas = useFreeWorkspaceStore((s) => s.clearCanvas);
  const setTemplatesModalOpen = useFreeWorkspaceStore((s) => s.setTemplatesModalOpen);
  const setExportModalOpen = useFreeWorkspaceStore((s) => s.setExportModalOpen);
  const setGenoDrawerOpen = useFreeWorkspaceStore((s) => s.setGenoDrawerOpen);
  const setConvertModalOpen = useFreeWorkspaceStore((s) => s.setConvertModalOpen);

  const [query, setQuery] = useState('');

  // Keyboard shortcut listener for ctrl+k
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen(!isOpen);
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  const standardCommands = [
    {
      id: 'fit-view',
      title: 'Fit Canvas to Screen',
      icon: Maximize2,
      action: () => {
        fitView({ padding: 0.2, duration: 400 });
        setIsOpen(false);
      },
    },
    {
      id: 'undo',
      title: 'Undo Last Action (ctrl+z)',
      icon: Undo2,
      action: () => {
        undo();
        setIsOpen(false);
      },
    },
    {
      id: 'redo',
      title: 'Redo Action (ctrl+y)',
      icon: Redo2,
      action: () => {
        redo();
        setIsOpen(false);
      },
    },
    {
      id: 'templates',
      title: 'Open Starter Templates Gallery',
      icon: LayoutGrid,
      action: () => {
        setTemplatesModalOpen(true);
        setIsOpen(false);
      },
    },
    {
      id: 'export',
      title: 'Export Diagram (PNG, PDF, SVG, JSON)',
      icon: Download,
      action: () => {
        setExportModalOpen(true);
        setIsOpen(false);
      },
    },
    {
      id: 'geno-review',
      title: 'Analyze Architecture with Geno AI',
      icon: Bot,
      action: () => {
        setGenoDrawerOpen(true);
        setIsOpen(false);
      },
    },
    {
      id: 'convert',
      title: 'Convert to My Architecture Canonical State',
      icon: ArrowRightLeft,
      action: () => {
        setConvertModalOpen(true);
        setIsOpen(false);
      },
    },
    {
      id: 'clear',
      title: 'Clear Entire Canvas',
      icon: Trash2,
      action: () => {
        clearCanvas();
        addToast('info', 'Canvas cleared');
        setIsOpen(false);
      },
    },
  ];

  const matchedComponents = ALL_CATALOG_ITEMS.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase()) ||
    item.technology.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5);

  const matchedCommands = standardCommands.filter((cmd) =>
    cmd.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      onClick={() => setIsOpen(false)}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-24 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-border bg-surface-elevated shadow-2xl overflow-hidden ring-1 ring-white/10"
      >
        {/* Search Bar */}
        <div className="flex items-center border-b border-border px-4 py-3">
          <Search size={16} className="text-cyan-400 mr-2.5" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search components..."
            className="w-full bg-transparent text-sm text-content-primary placeholder:text-content-muted outline-none"
          />
          <button
            onClick={() => setIsOpen(false)}
            className="rounded p-1 text-content-tertiary hover:bg-white/10 hover:text-content-primary"
          >
            <X size={16} />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-3">
          {/* Quick Components */}
          {matchedComponents.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
                Add Component to Canvas
              </div>
              <div className="space-y-1 mt-1">
                {matchedComponents.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      addNode({
                        data: {
                          id: '',
                          name: item.name,
                          subtitle: item.subtitle,
                          category: item.category,
                          technology: item.technology,
                          cloudProvider: item.cloudProvider,
                          icon: item.defaultIcon,
                        },
                      });
                      setIsOpen(false);
                      addToast('success', `Added ${item.name}`);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-left text-content-primary hover:bg-cyan-500/10 hover:text-cyan-300"
                  >
                    <div className="flex items-center gap-2">
                      <Plus size={13} className="text-cyan-400" />
                      <span className="font-medium">{item.name}</span>
                      <span className="text-[10px] text-content-tertiary">({item.technology})</span>
                    </div>
                    <span className="text-[10px] text-cyan-400">Insert</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Commands */}
          {matchedCommands.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
                Workspace Actions
              </div>
              <div className="space-y-1 mt-1">
                {matchedCommands.map((cmd) => {
                  const IconComp = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      onClick={cmd.action}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-left text-content-secondary hover:bg-white/5 hover:text-content-primary"
                    >
                      <IconComp size={14} className="text-cyan-400" />
                      <span>{cmd.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border bg-surface-card px-4 py-2 text-[11px] text-content-tertiary flex items-center justify-between">
          <span>Navigate with arrows, select with Enter</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
