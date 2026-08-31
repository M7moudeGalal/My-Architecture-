import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, ShieldCheck, ShieldAlert, Zap } from 'lucide-react';
import { useArchitecture } from '@/hooks/useArchitecture';
import type { ValidationItem, RiskFinding } from '@/types/architecture';
import { cn } from '@/utils/cn';

const statusConfig = {
  valid: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10', label: 'Valid' },
  warning: { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10', label: 'Warning' },
  conflict: { icon: XCircle, color: 'text-error', bg: 'bg-error/10', label: 'Conflict' },
};

function ValidationRow({ item, index }: { item: ValidationItem; index: number }) {
  const config = statusConfig[item.status];
  const Icon = config.icon;

  return (
    <motion.button
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      whileHover={{ x: 2 }}
      onClick={() => {
        if (item.nodes && item.nodes.length > 0) {
          const event = new CustomEvent('focus-nodes', { detail: item.nodes });
          window.dispatchEvent(event);
        }
      }}
      className={cn(
        'flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition-colors',
        item.status === 'valid' && 'border-success/20 bg-success/5 hover:border-success/40',
        item.status === 'warning' && 'border-warning/20 bg-warning/5 hover:border-warning/40',
        item.status === 'conflict' && 'border-error/20 bg-error/5 hover:border-error/40',
      )}
    >
      <div className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full', config.bg)}>
        <Icon size={12} className={config.color} />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-content-primary">{item.message}</span>
        {item.explanation && (
          <span className="text-[11px] text-content-secondary leading-relaxed">{item.explanation}</span>
        )}
      </div>
    </motion.button>
  );
}

export function ValidationPanel() {
  const { validation, result } = useArchitecture();
  const risks: RiskFinding[] = result?.risks ?? [];

  if (!validation && risks.length === 0) return null;

  const valid = validation?.valid ?? [];
  const warnings = validation?.warnings ?? [];
  const conflicts = validation?.conflicts ?? [];

  return (
    <div className="flex flex-col gap-4">
      {/* Backend Risk Analysis */}
      {risks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-warning/30 bg-surface-elevated p-4 shadow-sm"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert size={16} className="text-warning" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-warning">
                Architectural Risk & Bottleneck Analysis
              </h3>
            </div>
            <span className="rounded bg-warning/10 px-2 py-0.5 text-[10px] font-mono text-warning">
              {risks.length} Detected
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {risks.map((risk) => (
              <div
                key={risk.id}
                className="rounded-xl border border-border bg-surface p-3 text-xs leading-relaxed"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-content-primary">{risk.title}</span>
                  <span className="rounded bg-error/10 px-1.5 py-0.5 text-[9px] font-mono font-bold text-error uppercase">
                    {risk.severity}
                  </span>
                </div>
                <p className="text-[11px] text-content-secondary mb-2">{risk.description}</p>
                <div className="rounded-lg bg-surface-inset p-2 border border-border/70 text-[11px]">
                  <strong className="text-success flex items-center gap-1 mb-0.5">
                    <Zap size={11} /> Mitigation Strategy:
                  </strong>
                  <span className="text-content-secondary">{risk.mitigation_strategy}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Standard Compatibility & Rule Validation */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-border bg-surface-elevated p-4 shadow-sm"
      >
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck size={16} className="text-accent-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-content-secondary">
            Compatibility & SPOF Diagnostics
          </h3>
        </div>

        <div className="flex flex-col gap-2">
          {conflicts.map((item, index) => (
            <ValidationRow key={`conflict-${index}`} item={item} index={index} />
          ))}
          {warnings.map((item, index) => (
            <ValidationRow key={`warning-${index}`} item={item} index={index + conflicts.length} />
          ))}
          {valid.map((item, index) => (
            <ValidationRow key={`valid-${index}`} item={item} index={index + conflicts.length + warnings.length} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
