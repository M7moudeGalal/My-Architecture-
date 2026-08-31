import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2 } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/SegmentedControl';
import { useConfigStore } from '@/store/configStore';
import { useArchitecture } from '@/hooks/useArchitecture';
import {
  ARCHITECTURE_STYLES, DATABASE_TYPES, CLOUD_PROVIDERS,
  CACHE_OPTIONS, MESSAGING_OPTIONS,
} from '@/utils/options';
import { useToastStore } from '@/store/toastStore';
import type {
  ArchitectureStyle, DatabaseType, CloudProvider,
  CacheType, MessagingType,
} from '@/types/architecture';

export function ModifyDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { config, updateConfig } = useConfigStore();
  const { regenerate, isRegenerating, result } = useArchitecture();
  const addToast = useToastStore((s) => s.addToast);
  const [localConfig, setLocalConfig] = useState(config);

  const handleUpdate = (partial: Partial<typeof localConfig>) => {
    const updated = { ...localConfig, ...partial };
    setLocalConfig(updated);
    updateConfig(partial);
  };

  const handleRegenerate = async () => {
    if (!result) return;
    updateConfig(localConfig);
    await regenerate();
    addToast('success', 'Architecture regenerated successfully');
    onClose();
  };

  const sections = [
    {
      title: 'Architecture',
      options: ARCHITECTURE_STYLES.map((a) => ({ id: a.id as string, label: a.label })),
      value: localConfig.architecture,
      onSelect: (v: string) => handleUpdate({ architecture: v as ArchitectureStyle }),
    },
    {
      title: 'Database',
      options: DATABASE_TYPES.map((d) => ({ id: d.id as string, label: d.label })),
      value: localConfig.database,
      onSelect: (v: string) => handleUpdate({ database: v as DatabaseType }),
    },
    {
      title: 'Cloud',
      options: CLOUD_PROVIDERS.map((c) => ({ id: c.id as string, label: c.label })),
      value: localConfig.cloud,
      onSelect: (v: string) => handleUpdate({ cloud: v as CloudProvider }),
    },
    {
      title: 'Cache',
      options: CACHE_OPTIONS.map((c) => ({ id: c.id as string, label: c.label })),
      value: localConfig.cache,
      onSelect: (v: string) => handleUpdate({ cache: v as CacheType }),
    },
    {
      title: 'Messaging',
      options: MESSAGING_OPTIONS.map((m) => ({ id: m.id as string, label: m.label })),
      value: localConfig.messaging,
      onSelect: (v: string) => handleUpdate({ messaging: v as MessagingType }),
    },
  ];

  return (
    <Drawer open={open} onClose={onClose} title="Modify Architecture" side="right">
      <div className="flex flex-col gap-6">
        <p className="text-sm text-content-secondary">
          Change your requirements and regenerate the architecture. The engine will animate the differences.
        </p>

        {sections.map((section) => (
          <div key={section.title}>
            <h3 className="mb-2 text-xs font-semibold uppercase text-content-muted">{section.title}</h3>
            <div className="flex flex-wrap gap-2">
              {section.options.map((opt) => (
                <Chip
                  key={opt.id}
                  selected={section.value === opt.id}
                  onClick={() => section.onSelect(opt.id)}
                  label={opt.label}
                />
              ))}
            </div>
          </div>
        ))}

        <Button
          onClick={handleRegenerate}
          disabled={isRegenerating}
          className="w-full"
        >
          {isRegenerating ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Regenerating...
            </>
          ) : (
            <>
              <Sparkles size={16} />
              Regenerate Architecture
            </>
          )}
        </Button>
      </div>
    </Drawer>
  );
}
