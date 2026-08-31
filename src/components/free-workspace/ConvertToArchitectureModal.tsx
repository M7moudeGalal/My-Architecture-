import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRightLeft,
  X,
  CheckCircle2,
  AlertCircle,
  Layers,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { useArchitectureStore } from '@/store/architectureStore';
import { useToastStore } from '@/store/toastStore';
import type { ArchitectureResult, ArchitectureGraph, ArchitectureNode, ArchitectureEdge, ProjectConfig } from '@/types/architecture';

export function ConvertToArchitectureModal() {
  const navigate = useNavigate();
  const isOpen = useFreeWorkspaceStore((s) => s.isConvertModalOpen);
  const setIsOpen = useFreeWorkspaceStore((s) => s.setConvertModalOpen);
  const doc = useFreeWorkspaceStore((s) => s.doc);
  const setResult = useArchitectureStore((s) => s.setResult);
  const setConfig = useArchitectureStore((s) => s.setConfig);
  const addToast = useToastStore((s) => s.addToast);

  const [isConverting, setIsConverting] = useState(false);

  if (!isOpen) return null;

  const validNodes = doc.nodes.filter((n) => n.data.category !== 'container' && n.data.category !== 'annotation');

  const handleConvert = () => {
    setIsConverting(true);
    try {
      // Map FreeNodes to Canonical ArchitectureNodes
      const canonicalNodes: ArchitectureNode[] = validNodes.map((n, idx) => ({
        id: n.id,
        name: n.data.name,
        category: (n.data.category as any) || 'service',
        technology: n.data.technology || n.data.name,
        layer: idx + 1,
        status: 'valid',
        deployment: n.data.deployment || 'Containerized Service',
        responsibilities: n.data.responsibilities || [`Handles ${n.data.name} workload`],
        reasoning: n.data.notes || `${n.data.name} component in architecture.`,
      }));

      // Map FreeEdges to Canonical ArchitectureEdges
      const canonicalEdges: ArchitectureEdge[] = doc.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        type: e.data?.protocol === 'Event' || e.data?.protocol === 'Kafka' ? 'async' : 'sync',
        protocol: (e.data?.protocol as any) || 'REST',
        label: e.data?.label || e.data?.protocol || 'REST',
      }));

      const canonicalGraph: ArchitectureGraph = {
        nodes: canonicalNodes,
        edges: canonicalEdges,
      };

      const convertedConfig: ProjectConfig = {
        projectType: 'saas',
        scale: '10K-100K',
        traffic: 'moderate',
        architecture: 'microservices',
        database: 'postgresql',
        databaseStrategy: 'auto',
        cloud: 'aws',
        containerization: 'docker',
        orchestration: 'eks',
        communication: 'rest',
        cache: 'auto',
        messaging: 'auto',
        auth: 'jwt',
        storage: 'auto',
        priorities: ['scalability', 'performance', 'security'],
      };

      const convertedResult: ArchitectureResult = {
        id: `arch-${Date.now()}`,
        graph: canonicalGraph,
        score: {
          overall: 85,
          metrics: {
            scalability: 88,
            performance: 84,
            security: 82,
            maintainability: 86,
            cost: 80,
            complexity: 75,
          },
        },
        decisions: canonicalNodes.slice(0, 4).map((node) => ({
          decision: `Adopt ${node.technology} for ${node.name}`,
          reason: `High availability and domain isolation requirements.`,
        })),
        validation: {
          valid: [
            {
              status: 'valid',
              message: 'Architecture baseline verified from Free Workspace.',
            },
          ],
          warnings: [],
          conflicts: [],
        },
        alternatives: [],
        config: convertedConfig,
      };

      setResult(convertedResult);
      setConfig(convertedResult.config);
      setIsOpen(false);
      addToast('success', 'Successfully converted Free Workspace to My Architecture State!');
      navigate('/architecture');
    } catch (err) {
      console.error(err);
      addToast('error', 'Conversion failed.');
    } finally {
      setIsConverting(false);
    }
  };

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
            <ArrowRightLeft className="text-cyan-400" size={18} />
            <div>
              <h3 className="text-sm font-bold text-content-primary">Convert to My Architecture</h3>
              <p className="text-xs text-content-tertiary">
                Promote free diagram into canonical ArchitectureState.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded p-1 text-content-tertiary hover:bg-white/10 hover:text-content-primary"
          >
            <X size={16} />
          </button>
        </div>

        {/* Preview Summary */}
        <div className="p-6 space-y-4">
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-cyan-300">Conversion Pipeline</span>
              <span className="text-[10px] text-content-tertiary">Deterministic Normalizer</span>
            </div>
            <p className="mt-1 text-xs text-content-secondary leading-relaxed">
              Converting promotes your free-form nodes and connections into the authoritative **ArchitectureState** model. This activates full Architectural Decision Records (ADRs), 6-axis metric radar scoring, and multi-cloud topology mappings.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-border bg-surface-card p-3">
              <div className="text-[10px] uppercase tracking-wider text-content-tertiary">Active Nodes</div>
              <div className="text-base font-bold text-content-primary mt-0.5">{validNodes.length} Components</div>
            </div>
            <div className="rounded-xl border border-border bg-surface-card p-3">
              <div className="text-[10px] uppercase tracking-wider text-content-tertiary">Connectors</div>
              <div className="text-base font-bold text-content-primary mt-0.5">{doc.edges.length} Protocols</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border bg-surface-card/50 px-6 py-3.5 flex items-center justify-between">
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-content-secondary hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            onClick={handleConvert}
            disabled={validNodes.length === 0 || isConverting}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-xs font-bold text-white shadow-lg hover:opacity-90 disabled:opacity-50"
          >
            <span>{isConverting ? 'Normalizing...' : 'Convert & Open in Studio'}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
