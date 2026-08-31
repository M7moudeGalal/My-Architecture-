import { motion } from 'framer-motion';
import { Users, Activity, Sparkles, TrendingUp, Zap, Server, Globe } from 'lucide-react';
import { useConfigStore } from '@/store/configStore';
import { SCALE_LEVELS, TRAFFIC_LEVELS } from '@/utils/options';
import { OptionCard } from '@/components/ui/SegmentedControl';
import type { ScaleLevel, TrafficLevel } from '@/types/architecture';

const scaleIcons = [Sparkles, Users, TrendingUp, Server, Globe];
const trafficIcons = [Activity, Zap, TrendingUp, Zap, Sparkles];

export function StepScale() {
  const { config, updateConfig } = useConfigStore();

  const scaleIndex = SCALE_LEVELS.findIndex((s) => s.id === config.scale);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl font-bold text-content-primary tracking-tight">
          How big do you expect this system to become?
        </h2>
        <p className="mt-1 text-sm text-content-secondary">
          Configure user scale and concurrency peaks to size services and caching accurately.
        </p>
      </div>

      <div className="flex flex-col gap-7">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent-500/10 text-accent-500">
              <Users size={14} />
            </div>
            <h3 className="text-sm font-bold text-content-primary">Expected User Volume</h3>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {SCALE_LEVELS.map((level, index) => {
              const Icon = scaleIcons[index] ?? Users;
              const isSelected = config.scale === level.id;
              return (
                <motion.div
                  key={level.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                >
                  <OptionCard
                    selected={isSelected}
                    onClick={() => updateConfig({ scale: level.id as ScaleLevel })}
                    icon={<Icon size={18} />}
                    title={level.label}
                    description={level.description}
                  />
                </motion.div>
              );
            })}
          </div>

          <ScaleVisualization activeIndex={scaleIndex} count={SCALE_LEVELS.length} />
        </div>

        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent-500/10 text-accent-500">
              <Activity size={14} />
            </div>
            <h3 className="text-sm font-bold text-content-primary">Traffic Load Behavior</h3>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {TRAFFIC_LEVELS.map((level, index) => {
              const Icon = trafficIcons[index] ?? Activity;
              const isSelected = config.traffic === level.id;
              return (
                <motion.div
                  key={level.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                >
                  <OptionCard
                    selected={isSelected}
                    onClick={() => updateConfig({ traffic: level.id as TrafficLevel })}
                    icon={<Icon size={18} />}
                    title={level.label}
                    description={level.description}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ScaleVisualization({ activeIndex, count }: { activeIndex: number; count: number }) {
  return (
    <div className="mt-4 flex items-end gap-1.5 rounded-2xl border border-border bg-surface-elevated p-4 shadow-sm">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ height: 4 }}
          animate={{
            height: i <= activeIndex ? 10 + i * 14 : 6,
            backgroundColor: i <= activeIndex ? 'rgb(var(--accent-500))' : 'rgb(var(--border-strong))',
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
          className="flex-1 rounded-md"
          style={{ minHeight: 6 }}
        />
      ))}
    </div>
  );
}
