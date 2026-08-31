import { motion, Reorder } from 'framer-motion';
import {
  TrendingUp, Gauge, ShieldCheck, Wrench, DollarSign, Feather, Activity,
  type LucideIcon, GripVertical,
} from 'lucide-react';
import { useConfigStore } from '@/store/configStore';
import { PRIORITIES } from '@/utils/options';
import type { PriorityKey } from '@/types/architecture';

const iconMap: Record<string, LucideIcon> = {
  TrendingUp, Gauge, ShieldCheck, Wrench, DollarSign, Feather, Activity,
};

export function StepPriorities() {
  const { config, updateConfig, reorderPriorities } = useConfigStore();

  const selected = config.priorities;
  const unselected = PRIORITIES.filter((p) => !selected.includes(p.id as PriorityKey));

  const toggle = (id: PriorityKey) => {
    if (selected.includes(id)) {
      updateConfig({ priorities: selected.filter((p) => p !== id) });
    } else {
      updateConfig({ priorities: [...selected, id] });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-content-primary">What matters most?</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Drag to reorder your priorities. The top priority influences architecture decisions the most.
        </p>
      </div>

      {selected.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-content-secondary">Your Priorities</h3>
          <Reorder.Group
            axis="y"
            values={selected}
            onReorder={(newOrder) => reorderPriorities(newOrder as PriorityKey[])}
            className="flex flex-col gap-2"
          >
            {selected.map((id, index) => {
              const priority = PRIORITIES.find((p) => p.id === id);
              if (!priority) return null;
              const Icon = iconMap[priority.icon] ?? Feather;

              return (
                <Reorder.Item
                  key={id}
                  value={id}
                  className="flex cursor-grab items-center gap-3 rounded-xl border border-border bg-surface-elevated p-4 active:cursor-grabbing"
                  whileDrag={{ scale: 1.02, boxShadow: '0 8px 32px -4px rgb(0 0 0 / 0.3)' }}
                >
                  <GripVertical size={16} className="text-content-muted" />
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/10">
                    <Icon size={16} className="text-accent-500" />
                  </div>
                  <span className="flex-1 text-sm font-medium text-content-primary">{priority.label}</span>
                  <span className="rounded-md bg-accent-500/10 px-2 py-0.5 text-xs font-mono text-accent-500">
                    Priority {index + 1}
                  </span>
                  <button
                    onClick={() => toggle(id as PriorityKey)}
                    className="rounded-md p-1 text-content-muted hover:text-content-primary transition-colors"
                  >
                    ×
                  </button>
                </Reorder.Item>
              );
            })}
          </Reorder.Group>
        </div>
      )}

      {unselected.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-content-secondary">Available</h3>
          <div className="flex flex-wrap gap-2">
            {unselected.map((priority) => {
              const Icon = iconMap[priority.icon] ?? Feather;
              return (
                <motion.button
                  key={priority.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => toggle(priority.id as PriorityKey)}
                  className="inline-flex items-center gap-2 rounded-full border border-dashed border-border-strong px-3.5 py-2 text-sm font-medium text-content-secondary transition-colors hover:border-accent-500 hover:text-accent-500"
                >
                  <Icon size={14} />
                  {priority.label}
                  <span className="text-content-muted">+</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
