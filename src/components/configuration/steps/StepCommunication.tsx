import { motion } from 'framer-motion';
import { MessageSquare, Database, Mail, Lock, HardDrive } from 'lucide-react';
import { useConfigStore } from '@/store/configStore';
import {
  COMMUNICATION_TYPES, CACHE_OPTIONS, MESSAGING_OPTIONS,
  AUTH_OPTIONS, STORAGE_OPTIONS,
} from '@/utils/options';
import { Chip } from '@/components/ui/SegmentedControl';
import type {
  CommunicationType, CacheType, MessagingType, AuthType, StorageType,
} from '@/types/architecture';

export function StepCommunication() {
  const { config, updateConfig } = useConfigStore();

  const sections = [
    {
      icon: MessageSquare,
      title: 'Communication',
      options: COMMUNICATION_TYPES,
      value: config.communication,
      onSelect: (v: string) => updateConfig({ communication: v as CommunicationType }),
    },
    {
      icon: Database,
      title: 'Cache',
      options: CACHE_OPTIONS,
      value: config.cache,
      onSelect: (v: string) => updateConfig({ cache: v as CacheType }),
    },
    {
      icon: Mail,
      title: 'Messaging',
      options: MESSAGING_OPTIONS,
      value: config.messaging,
      onSelect: (v: string) => updateConfig({ messaging: v as MessagingType }),
    },
    {
      icon: Lock,
      title: 'Authentication',
      options: AUTH_OPTIONS,
      value: config.auth,
      onSelect: (v: string) => updateConfig({ auth: v as AuthType }),
    },
    {
      icon: HardDrive,
      title: 'Storage',
      options: STORAGE_OPTIONS,
      value: config.storage,
      onSelect: (v: string) => updateConfig({ storage: v as StorageType }),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl font-semibold text-content-primary">How do components communicate?</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Choose your communication, caching, messaging, auth, and storage.
        </p>
      </div>

      {sections.map((section, index) => (
        <motion.div
          key={section.title}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.06 }}
        >
          <div className="mb-3 flex items-center gap-2">
            <section.icon size={16} className="text-accent-500" />
            <h3 className="text-sm font-semibold text-content-secondary">{section.title}</h3>
          </div>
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
        </motion.div>
      ))}
    </div>
  );
}
