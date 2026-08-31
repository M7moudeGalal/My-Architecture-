import React from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  X,
  Unlock,
} from 'lucide-react';
import type { ConnectionValidationResult } from '@/utils/logicalValidation';

interface ConnectionBlockedModalProps {
  validation: ConnectionValidationResult;
  sourceName: string;
  targetName: string;
  onApplyQuickFix?: () => void;
  onOverride?: () => void;
  onClose: () => void;
}

export function ConnectionBlockedModal({
  validation,
  sourceName,
  targetName,
  onApplyQuickFix,
  onOverride,
  onClose,
}: ConnectionBlockedModalProps) {
  const primaryIssue = validation.issues[0];
  const ruleId = primaryIssue?.rule_id || 'LOGICAL-RULE-BLOCK';
  const reason = primaryIssue?.reason || 'This connection is architecturally invalid.';
  const recommendation = primaryIssue?.recommendation || 'Follow standard tiered architecture patterns.';
  const quickFix = validation.quick_fix || primaryIssue?.quick_fix;
  const recommendedPath = validation.recommended_path || [sourceName, 'API Gateway', 'Backend Service', targetName];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-rose-500/30 bg-surface-elevated p-6 shadow-2xl ring-1 ring-rose-500/20"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-400 shadow-lg shadow-rose-500/10">
              <ShieldAlert size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-content-primary">
                  {primaryIssue?.title || 'Connection Architecturally Blocked'}
                </h3>
                <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-rose-400 border border-rose-500/40">
                  {ruleId}
                </span>
              </div>
              <p className="text-xs text-content-tertiary mt-0.5">
                Deterministic Logical Architecture Engine
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1 text-content-tertiary hover:bg-surface hover:text-content-primary transition-all"
          >
            <X size={16} />
          </button>
        </div>

        {/* Reason Body */}
        <div className="mt-4 space-y-3.5 text-xs">
          <div className="rounded-xl border border-rose-500/20 bg-rose-950/20 p-3 text-rose-200/90 leading-relaxed">
            {reason}
          </div>

          {/* Recommended Architecture Path Flow */}
          {recommendedPath && recommendedPath.length > 2 && (
            <div className="rounded-xl border border-border bg-surface-inset p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                <CheckCircle2 size={13} />
                <span>Recommended Architectural Path</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {recommendedPath.map((step, idx) => (
                  <React.Fragment key={idx}>
                    <span className="rounded-lg border border-border bg-surface px-2.5 py-1 font-semibold text-content-primary shadow-sm">
                      {step}
                    </span>
                    {idx < recommendedPath.length - 1 && (
                      <ArrowRight size={12} className="text-cyan-400 shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Architectural Recommendation */}
          <div className="text-[11px] text-content-secondary">
            <span className="font-semibold text-content-primary">Recommendation: </span>
            {recommendation}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4 gap-2">
          {onOverride ? (
            <button
              onClick={onOverride}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-content-tertiary hover:text-content-primary hover:border-amber-500/40 transition-all"
              title="Allow as visual exception (marked as USER_OVERRIDE)"
            >
              <Unlock size={12} />
              <span>Override (Visual Only)</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-content-secondary hover:bg-surface-elevated hover:text-content-primary transition-all"
            >
              Cancel
            </button>

            {quickFix && onApplyQuickFix && (
              <button
                onClick={onApplyQuickFix}
                className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-1.5 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-blue-500 transition-all"
              >
                <Sparkles size={13} />
                <span>{quickFix.label || 'Apply Quick Fix'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
