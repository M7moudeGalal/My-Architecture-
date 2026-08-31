import { useState } from 'react';
import {
  LayoutGrid,
  X,
  Sparkles,
  Layers,
  BrainCircuit,
  Cloud,
  Radio,
  BarChart3,
  Check,
} from 'lucide-react';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { STARTER_TEMPLATES } from '@/utils/freeWorkspaceTemplates';
import type { FreeWorkspaceTemplate } from '@/types/freeWorkspace';
import { useToastStore } from '@/store/toastStore';
import { cn } from '@/utils/cn';

const CATEGORY_ICONS: Record<string, typeof Layers> = {
  starter: Layers,
  cloud: Cloud,
  ai_ml: BrainCircuit,
  data: Radio,
  microservices: LayoutGrid,
};

export function TemplatesModal() {
  const isOpen = useFreeWorkspaceStore((s) => s.isTemplatesModalOpen);
  const setIsOpen = useFreeWorkspaceStore((s) => s.setTemplatesModalOpen);
  const loadTemplate = useFreeWorkspaceStore((s) => s.loadTemplate);
  const addToast = useToastStore((s) => s.addToast);

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<FreeWorkspaceTemplate>(STARTER_TEMPLATES[1] || STARTER_TEMPLATES[0]);

  if (!isOpen) return null;

  const categories = [
    { id: 'all', label: 'All Templates' },
    { id: 'starter', label: 'Starters' },
    { id: 'cloud', label: 'Cloud-Native' },
    { id: 'ai_ml', label: 'AI & ML / RAG' },
    { id: 'data', label: 'Data & Streaming' },
  ];

  const filteredTemplates = STARTER_TEMPLATES.filter(
    (t) => activeCategory === 'all' || t.category === activeCategory
  );

  const handleApply = (template: FreeWorkspaceTemplate) => {
    loadTemplate(template);
    addToast('success', `Loaded "${template.name}" template into canvas`);
    setIsOpen(false);
  };

  return (
    <div
      onClick={() => setIsOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[80vh] w-full max-w-4xl flex-col rounded-2xl border border-border bg-surface-elevated shadow-2xl overflow-hidden ring-1 ring-white/10"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <LayoutGrid className="text-cyan-400" size={20} />
            <div>
              <h3 className="text-sm font-bold text-content-primary">Architecture Starter Templates</h3>
              <p className="text-xs text-content-tertiary">
                Choose a production-grade baseline topology or start from an empty canvas.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1.5 text-content-tertiary hover:bg-white/10 hover:text-content-primary"
          >
            <X size={18} />
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex border-b border-border bg-surface-card/40 px-6 py-2 gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                activeCategory === c.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-content-tertiary hover:bg-white/5 hover:text-content-secondary'
              )}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Body: 2 Columns (Grid + Preview) */}
        <div className="grid flex-1 grid-cols-1 md:grid-cols-2 gap-4 p-6 overflow-y-auto">
          {/* Template Grid */}
          <div className="space-y-2.5 pr-2 overflow-y-auto max-h-[50vh]">
            {filteredTemplates.map((t) => {
              const isSelected = selectedTemplate.id === t.id;
              const IconComp = CATEGORY_ICONS[t.category] || Layers;

              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTemplate(t)}
                  className={cn(
                    'group flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-all',
                    isSelected
                      ? 'border-cyan-400 bg-cyan-950/40 ring-1 ring-cyan-400/40'
                      : 'border-border/60 bg-surface-card/60 hover:border-slate-600'
                  )}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                    <IconComp size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-content-primary group-hover:text-cyan-300">
                        {t.name}
                      </h4>
                      <span className="text-[10px] text-content-tertiary">
                        {t.nodes.length} nodes
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-content-tertiary line-clamp-2">
                      {t.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Preview & Action */}
          <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-surface-card/40 p-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-400 border border-cyan-500/30">
                  {selectedTemplate.category}
                </span>
                <span className="text-xs text-content-tertiary">
                  {selectedTemplate.nodes.length} Nodes • {selectedTemplate.edges.length} Connectors
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-content-primary">{selectedTemplate.name}</h3>
              <p className="mt-2 text-xs leading-relaxed text-content-secondary">
                {selectedTemplate.description}
              </p>

              {/* Tags */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {selectedTemplate.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-content-tertiary border border-border/50"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Included Components Preview */}
              <div className="mt-5 border-t border-border/60 pt-3">
                <div className="text-[11px] font-semibold text-content-secondary mb-2">
                  Sample Components Included:
                </div>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                  {selectedTemplate.nodes.map((n) => (
                    <span
                      key={n.id}
                      className="rounded bg-surface-elevated px-2 py-1 text-[10px] text-content-primary border border-border/60"
                    >
                      {n.data.name}
                    </span>
                  ))}
                  {selectedTemplate.nodes.length === 0 && (
                    <span className="text-xs text-content-tertiary italic">Clean blank canvas</span>
                  )}
                </div>
              </div>
            </div>

            {/* Apply Button */}
            <div className="mt-6 border-t border-border/60 pt-4 flex justify-end gap-2">
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-content-secondary hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={() => handleApply(selectedTemplate)}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-xs font-bold text-white shadow-lg hover:opacity-90"
              >
                <Check size={14} />
                <span>Load Template</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
