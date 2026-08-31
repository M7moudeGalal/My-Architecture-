import { motion } from 'framer-motion';
import {
  ShoppingCart,
  Landmark,
  HeartPulse,
  GraduationCap,
  Users,
  Utensils,
  Cloud,
  Play,
  Radio,
  Sparkles,
  Bot,
  TrendingUp,
  Share2,
  BarChart3,
  Building2,
  Gamepad2,
  Cpu,
  Truck,
  Video,
  CreditCard,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react';
import { useConfigStore } from '@/store/configStore';
import { PROJECT_TYPES } from '@/utils/options';
import { OptionCard } from '@/components/ui/SegmentedControl';
import type { ProjectType } from '@/types/architecture';
import { useNavigate } from 'react-router-dom';

interface ProjectStyleConfig {
  icon: LucideIcon;
  gradient: string;
  badge: string;
}

const projectStyleMap: Record<string, ProjectStyleConfig> = {
  ecommerce: {
    icon: ShoppingBag,
    gradient: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20',
    badge: 'Commerce',
  },
  fintech: {
    icon: CreditCard,
    gradient: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-500/20',
    badge: 'Finance',
  },
  ai_agent: {
    icon: Bot,
    gradient: 'bg-gradient-to-br from-cyan-500 to-indigo-600 text-white shadow-cyan-500/20',
    badge: 'AI / LLM',
  },
  crypto_exchange: {
    icon: TrendingUp,
    gradient: 'bg-gradient-to-br from-amber-500 to-yellow-600 text-white shadow-amber-500/20',
    badge: 'Web3 / HFT',
  },
  collaborative_tool: {
    icon: Share2,
    gradient: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sky-500/20',
    badge: 'Real-Time',
  },
  analytics_pipeline: {
    icon: BarChart3,
    gradient: 'bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-emerald-500/20',
    badge: 'OLAP / BigData',
  },
  healthcare: {
    icon: HeartPulse,
    gradient: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-rose-500/20',
    badge: 'Medical',
  },
  saas: {
    icon: Building2,
    gradient: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/20',
    badge: 'B2B / SaaS',
  },
  streaming: {
    icon: Video,
    gradient: 'bg-gradient-to-br from-fuchsia-500 to-rose-600 text-white shadow-fuchsia-500/20',
    badge: 'Media',
  },
  food_delivery: {
    icon: Truck,
    gradient: 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-orange-500/20',
    badge: 'Logistics',
  },
  gaming: {
    icon: Gamepad2,
    gradient: 'bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-purple-500/20',
    badge: 'Gaming',
  },
  iot: {
    icon: Cpu,
    gradient: 'bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-teal-500/20',
    badge: 'Hardware',
  },
  social: {
    icon: Users,
    gradient: 'bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-blue-500/20',
    badge: 'Community',
  },
  education: {
    icon: GraduationCap,
    gradient: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/20',
    badge: 'EdTech',
  },
};

const DOMAIN_PRESETS: Partial<Record<ProjectType, Partial<typeof useConfigStore.getState extends () => { config: infer C } ? C : never>>> = {
  ai_agent: {
    architecture: 'rag_ai_pipeline',
    database: 'pinecone',
    cache: 'redis',
    messaging: 'none',
    priorities: ['performance', 'scalability', 'security'],
  },
  crypto_exchange: {
    architecture: 'event_driven',
    database: 'clickhouse',
    cache: 'dragonfly',
    messaging: 'redpanda',
    traffic: 'very_high',
    priorities: ['performance', 'scalability', 'availability'],
  },
  collaborative_tool: {
    architecture: 'event_driven',
    database: 'supabase',
    cache: 'redis',
    messaging: 'nats',
    communication: 'events',
    priorities: ['performance', 'maintainability', 'scalability'],
  },
  analytics_pipeline: {
    architecture: 'event_driven',
    database: 'clickhouse',
    messaging: 'kafka',
    cache: 'redis',
    traffic: 'high',
    priorities: ['scalability', 'performance', 'maintainability'],
  },
  food_delivery: {
    architecture: 'microservices',
    database: 'mongodb',
    messaging: 'aws_sqs',
    cache: 'redis',
    priorities: ['scalability', 'availability', 'performance'],
  },
  gaming: {
    architecture: 'microservices',
    database: 'cassandra',
    cache: 'redis',
    messaging: 'kafka',
    traffic: 'very_high',
    priorities: ['performance', 'scalability', 'availability'],
  },
};

export function StepProject() {
  const { config, updateConfig } = useConfigStore();
  const navigate = useNavigate();

  const handleSelectProjectType = (typeId: ProjectType) => {
    const preset = DOMAIN_PRESETS[typeId] || {};
    updateConfig({
      projectType: typeId,
      ...preset,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-content-primary tracking-tight">
            What are you building?
          </h2>
          <p className="mt-1 text-sm text-content-secondary">
            Select a project domain or generate an architecture with natural language using Geno AI.
          </p>
        </div>

        {/* Geno AI Banner Button */}
        <button
          onClick={() => navigate('/geno-ai')}
          className="group flex items-center gap-2 rounded-xl border border-accent-500/40 bg-gradient-to-r from-accent-500/10 via-accent-500/5 to-transparent px-3.5 py-2 text-xs font-semibold text-accent-500 transition-all hover:border-accent-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.25)]"
        >
          <Sparkles size={14} className="animate-pulse" />
          <span>Need custom AI prompts? Try Geno AI</span>
          <span className="rounded bg-accent-500 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
            AI
          </span>
        </button>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {PROJECT_TYPES.map((type, index) => {
          const style = projectStyleMap[type.id] ?? {
            icon: Cloud,
            gradient: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white',
            badge: 'App',
          };
          const Icon = style.icon;
          const isSelected = config.projectType === type.id;

          return (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
            >
              <OptionCard
                selected={isSelected}
                onClick={() => handleSelectProjectType(type.id as ProjectType)}
                icon={<Icon size={22} />}
                iconGradient={isSelected ? style.gradient : undefined}
                badge={style.badge}
                title={type.label}
                description={type.description}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
