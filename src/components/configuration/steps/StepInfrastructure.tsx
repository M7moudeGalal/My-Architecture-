import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Cloud, Box, Ship } from 'lucide-react';
import { useConfigStore } from '@/store/configStore';
import {
  CLOUD_PROVIDERS, CONTAINERIZATION_OPTIONS, ORCHESTRATION_OPTIONS,
  getInfrastructureWarning,
} from '@/utils/options';
import { Chip } from '@/components/ui/SegmentedControl';
import type { CloudProvider, Containerization, Orchestration } from '@/types/architecture';

export function StepInfrastructure() {
  const { config, updateConfig } = useConfigStore();
  const warning = getInfrastructureWarning({
    containerization: config.containerization,
    orchestration: config.orchestration,
  });

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl font-semibold text-content-primary">Where will this run?</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Configure your cloud, containerization, and orchestration.
        </p>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <Cloud size={16} className="text-accent-500" />
          <h3 className="text-sm font-semibold text-content-secondary">Cloud Provider</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {CLOUD_PROVIDERS.map((c) => (
            <Chip
              key={c.id}
              selected={config.cloud === c.id}
              onClick={() => updateConfig({ cloud: c.id as CloudProvider })}
              label={c.label}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <Box size={16} className="text-accent-500" />
          <h3 className="text-sm font-semibold text-content-secondary">Containerization</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {CONTAINERIZATION_OPTIONS.map((c) => (
            <Chip
              key={c.id}
              selected={config.containerization === c.id}
              onClick={() => updateConfig({ containerization: c.id as Containerization })}
              label={c.label}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <Ship size={16} className="text-accent-500" />
          <h3 className="text-sm font-semibold text-content-secondary">Orchestration</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {ORCHESTRATION_OPTIONS.map((o) => (
            <Chip
              key={o.id}
              selected={config.orchestration === o.id}
              onClick={() => updateConfig({ orchestration: o.id as Orchestration })}
              label={o.label}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {warning && (
          <motion.div
            initial={{ opacity: 0, y: 10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: 10, height: 0 }}
            className="flex items-center gap-3 overflow-hidden rounded-xl border border-warning/30 bg-warning/5 px-4 py-3"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <AlertTriangle size={18} className="text-warning" />
            </motion.div>
            <p className="text-sm text-content-secondary">
              <span className="font-semibold text-warning">Warning:</span> {warning}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
