import { useState } from 'react';
import {
  Download,
  X,
  FileImage,
  FileText,
  Code2,
  FileJson,
  Check,
  Sparkles,
} from 'lucide-react';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { exportPNG, exportPDF, exportSVG } from '@/utils/export';
import { useToastStore } from '@/store/toastStore';
import { cn } from '@/utils/cn';

export function ExportModal() {
  const isOpen = useFreeWorkspaceStore((s) => s.isExportModalOpen);
  const setIsOpen = useFreeWorkspaceStore((s) => s.setExportModalOpen);
  const doc = useFreeWorkspaceStore((s) => s.doc);
  const addToast = useToastStore((s) => s.addToast);

  const [exportFormat, setExportFormat] = useState<'png' | 'pdf' | 'svg' | 'json' | 'mermaid'>('png');
  const [includeBackground, setIncludeBackground] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const handleExport = async () => {
    setIsExporting(true);
    const sanitizedName = (doc.name || 'architecture').toLowerCase().replace(/\s+/g, '_');

    try {
      if (exportFormat === 'json') {
        const jsonString = JSON.stringify(doc, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${sanitizedName}.json`;
        a.click();
        URL.revokeObjectURL(url);
        addToast('success', `Exported ${sanitizedName}.json`);
      } else if (exportFormat === 'mermaid') {
        let mmd = 'graph TD\n';
        doc.nodes.forEach((n) => {
          mmd += `  ${n.id}["${n.data.name} (${n.data.technology || n.data.category})"]\n`;
        });
        doc.edges.forEach((e) => {
          const label = e.data?.label ? `|${e.data.label}|` : '';
          mmd += `  ${e.source} -->${label} ${e.target}\n`;
        });
        const blob = new Blob([mmd], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${sanitizedName}.mmd`;
        a.click();
        URL.revokeObjectURL(url);
        addToast('success', `Exported ${sanitizedName}.mmd`);
      } else {
        const container = document.querySelector('.react-flow') as HTMLElement;
        if (!container) throw new Error('ReactFlow canvas container not found');

        if (exportFormat === 'png') {
          await exportPNG(container, `${sanitizedName}.png`);
          addToast('success', `Exported ${sanitizedName}.png (High-Res 2×)`);
        } else if (exportFormat === 'pdf') {
          await exportPDF(container, `${sanitizedName}.pdf`);
          addToast('success', `Exported ${sanitizedName}.pdf (Landscape Blueprint)`);
        } else if (exportFormat === 'svg') {
          await exportSVG(container, `${sanitizedName}.svg`);
          addToast('success', `Exported ${sanitizedName}.svg`);
        }
      }
      setIsOpen(false);
    } catch (err) {
      console.error('Export failed:', err);
      addToast('error', 'Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const formats = [
    {
      id: 'png',
      label: 'PNG Image (.png)',
      desc: 'High-definition 2× DPI raster image with dark theme styling',
      icon: FileImage,
    },
    {
      id: 'pdf',
      label: 'PDF Blueprint (.pdf)',
      desc: 'Landscape architectural document with metadata & timestamp',
      icon: FileText,
    },
    {
      id: 'svg',
      label: 'SVG Vector (.svg)',
      desc: 'Infinitely scalable vector graphic for documentation & presentations',
      icon: Code2,
    },
    {
      id: 'json',
      label: 'JSON Specification (.json)',
      desc: 'Full workspace document schema, positions, and element metadata',
      icon: FileJson,
    },
    {
      id: 'mermaid',
      label: 'Mermaid.js DSL (.mmd)',
      desc: 'Markdown text diagram for Git repositories and README files',
      icon: Code2,
    },
  ] as const;

  return (
    <div
      onClick={() => setIsOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-border bg-surface-elevated shadow-2xl overflow-hidden ring-1 ring-white/10"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2">
            <Download className="text-cyan-400" size={18} />
            <div>
              <h3 className="text-sm font-bold text-content-primary">Export Architecture Diagram</h3>
              <p className="text-xs text-content-tertiary">Select format and render options.</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded p-1 text-content-tertiary hover:bg-white/10 hover:text-content-primary"
          >
            <X size={16} />
          </button>
        </div>

        {/* Format Selector */}
        <div className="p-6 space-y-3">
          <div className="space-y-2">
            {formats.map((fmt) => {
              const isSelected = exportFormat === fmt.id;
              const IconComp = fmt.icon;

              return (
                <div
                  key={fmt.id}
                  onClick={() => setExportFormat(fmt.id)}
                  className={cn(
                    'flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all',
                    isSelected
                      ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200 ring-1 ring-cyan-400/40'
                      : 'border-border/60 bg-surface-card/60 text-content-secondary hover:border-slate-600'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-lg border',
                        isSelected
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                          : 'border-white/10 bg-white/5 text-content-tertiary'
                      )}
                    >
                      <IconComp size={16} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-content-primary">{fmt.label}</div>
                      <div className="text-[10px] text-content-tertiary">{fmt.desc}</div>
                    </div>
                  </div>

                  {isSelected && <Check size={16} className="text-cyan-400" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-border bg-surface-card/50 px-6 py-3.5 flex items-center justify-between">
          <div className="text-[11px] text-content-tertiary">
            Canvas contains <span className="font-semibold text-content-primary">{doc.nodes.length}</span> nodes,{' '}
            <span className="font-semibold text-content-primary">{doc.edges.length}</span> connectors
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-content-secondary hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-1.5 text-xs font-bold text-white shadow-lg hover:opacity-90 disabled:opacity-50"
            >
              <Download size={13} />
              <span>{isExporting ? 'Generating...' : 'Download Export'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
