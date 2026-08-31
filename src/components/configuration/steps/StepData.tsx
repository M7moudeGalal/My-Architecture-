import { motion, AnimatePresence } from 'framer-motion';
import { Database, Layers } from 'lucide-react';
import { useConfigStore } from '@/store/configStore';
import { DATABASE_TYPES, DATABASE_STRATEGIES } from '@/utils/options';
import { Chip } from '@/components/ui/SegmentedControl';
import type { DatabaseType, DatabaseStrategy } from '@/types/architecture';

export function StepData() {
  const { config, updateConfig } = useConfigStore();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl font-semibold text-content-primary">What data layer do you need?</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Choose your database and data strategy.
        </p>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <Database size={16} className="text-accent-500" />
          <h3 className="text-sm font-semibold text-content-secondary">Database</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {DATABASE_TYPES.map((db) => (
            <Chip
              key={db.id}
              selected={config.database === db.id}
              onClick={() => updateConfig({ database: db.id as DatabaseType })}
              label={db.label}
            />
          ))}
        </div>
      </div>

      {config.database !== 'none' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mb-3 flex items-center gap-2">
            <Layers size={16} className="text-accent-500" />
            <h3 className="text-sm font-semibold text-content-secondary">Database Strategy</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {DATABASE_STRATEGIES.map((strategy) => (
              <motion.button
                key={strategy.id}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => updateConfig({ databaseStrategy: strategy.id as DatabaseStrategy })}
                className={`flex flex-col gap-1 rounded-xl border p-4 text-left transition-all ${
                  config.databaseStrategy === strategy.id
                    ? 'border-accent-500 bg-accent-500/5 shadow-glow'
                    : 'border-border bg-surface-elevated hover:border-border-strong'
                }`}
              >
                <span className="text-sm font-semibold text-content-primary">{strategy.label}</span>
                <span className="text-xs text-content-secondary">{strategy.description}</span>
              </motion.button>
            ))}
          </div>

          <AnimatePresence>
            {config.databaseStrategy === 'database_per_service' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 overflow-hidden"
              >
                <div className="rounded-xl border border-accent-500/30 bg-accent-500/5 p-4">
                  <p className="mb-3 text-sm font-medium text-content-secondary">
                    Database Per Service means each service owns its data:
                  </p>
                  <div className="flex flex-col gap-2">
                    {['User Service → UserDB', 'Order Service → OrderDB', 'Payment Service → PaymentDB'].map((item) => (
                      <motion.div
                        key={item}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 rounded-lg bg-surface px-3 py-2 font-mono text-xs text-content-secondary"
                      >
                        <Database size={12} className="text-accent-500" />
                        {item}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
