import { motion } from 'framer-motion';
import { useConfigStore } from '@/store/configStore';
import {
  getProjectTypeLabel, formatConfigValue, PRIORITIES,
} from '@/utils/options';
import { cn } from '@/utils/cn';

export function StepReview() {
  const { config } = useConfigStore();

  const sections = [
    { label: 'Project', value: getProjectTypeLabel(config.projectType) },
    { label: 'Users', value: config.scale },
    { label: 'Traffic', value: formatConfigValue(config.traffic) },
    { label: 'Architecture', value: formatConfigValue(config.architecture) },
    { label: 'Cloud', value: config.cloud === 'none' ? 'None' : config.cloud.toUpperCase() },
    { label: 'Containerization', value: config.containerization === 'none' ? 'None' : formatConfigValue(config.containerization) },
    { label: 'Orchestration', value: config.orchestration === 'none' ? 'None' : config.orchestration.toUpperCase() },
    { label: 'Database', value: config.database === 'none' ? 'None' : formatConfigValue(config.database) },
    { label: 'Database Strategy', value: formatConfigValue(config.databaseStrategy) },
    { label: 'Communication', value: config.communication.toUpperCase() },
    { label: 'Cache', value: config.cache === 'none' ? 'None' : formatConfigValue(config.cache) },
    { label: 'Messaging', value: config.messaging === 'none' ? 'None' : formatConfigValue(config.messaging) },
    { label: 'Authentication', value: config.auth === 'none' ? 'None' : formatConfigValue(config.auth) },
    { label: 'Storage', value: config.storage === 'none' ? 'None' : formatConfigValue(config.storage) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-content-primary">Review your configuration</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Confirm everything looks right before generating.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-surface-elevated p-5"
        >
          <h3 className="mb-4 text-sm font-semibold text-content-secondary">Configuration</h3>
          <div className="flex flex-col gap-2">
            {sections.map((section, index) => (
              <motion.div
                key={section.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className="flex items-center justify-between border-b border-border/50 py-2 last:border-0"
              >
                <span className="text-xs text-content-muted">{section.label}</span>
                <span className="text-sm font-medium text-content-primary">{section.value}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-border bg-surface-elevated p-5"
        >
          <h3 className="mb-4 text-sm font-semibold text-content-secondary">Priorities</h3>
          <div className="flex flex-col gap-2">
            {config.priorities.map((id, index) => {
              const priority = PRIORITIES.find((p) => p.id === id);
              if (!priority) return null;
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={cn(
                    'flex items-center justify-between rounded-lg px-3 py-2',
                    index === 0 ? 'bg-accent-500/10' : 'bg-surface-inset',
                  )}
                >
                  <span className="text-sm font-medium text-content-primary">{priority.label}</span>
                  <span className="rounded-md bg-accent-500/10 px-2 py-0.5 text-xs font-mono text-accent-500">
                    #{index + 1}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
