import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Bot,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useConfigStore } from '@/store/configStore';
import { useArchitectureStore } from '@/store/architectureStore';
import { useToastStore } from '@/store/toastStore';
import { AnimatedGrid } from '@/components/layout/AnimatedGrid';
import api from '@/services';
import { mockApi } from '@/services/mockApi';
import type {
  ProjectType,
  ArchitectureStyle,
  DatabaseType,
  CloudProvider,
  MessagingType,
  ProjectConfig,
  ArchitectureResult,
} from '@/types/architecture';

interface PresetPrompt {
  id: string;
  title: string;
  category: string;
  prompt: string;
  inferredConfig: Partial<ProjectConfig>;
  explanation: string;
}

const PRESET_PROMPTS: PresetPrompt[] = [
  {
    id: 'ai-rag-agent',
    title: 'Enterprise AI Agent & RAG Pipeline',
    category: 'GenAI',
    prompt:
      'Design an enterprise AI Copilot with FastAPI, LangChain, Pinecone vector embeddings search, OpenAI streaming tokens (SSE), and PostgreSQL user workspace.',
    inferredConfig: {
      projectType: 'ai_agent',
      scale: '100K-1M',
      traffic: 'high',
      architecture: 'rag_ai_pipeline',
      database: 'pinecone',
      databaseStrategy: 'database_per_service',
      cloud: 'aws',
      containerization: 'docker',
      orchestration: 'eks',
      communication: 'rest',
      cache: 'redis',
      messaging: 'aws_sqs',
      auth: 'clerk',
      storage: 's3',
      priorities: ['performance', 'scalability', 'security'],
    },
    explanation:
      'Geno AI configures a RAG Vector Pipeline pairing Pinecone vector k-NN embeddings search with asynchronous document chunking workers and LLM token streaming.',
  },
  {
    id: 'crypto-trading-exchange',
    title: 'Sub-Millisecond Crypto & Stock Exchange',
    category: 'Trading',
    prompt:
      'Build a sub-millisecond crypto order matching exchange handling 500k req/sec with Rust, L3 in-memory order book, Redpanda/Kafka event streaming, and ClickHouse telemetry.',
    inferredConfig: {
      projectType: 'crypto_exchange',
      scale: '1M+',
      traffic: 'very_high',
      architecture: 'event_driven',
      database: 'clickhouse',
      databaseStrategy: 'database_per_service',
      cloud: 'aws',
      containerization: 'docker',
      orchestration: 'eks',
      communication: 'events',
      cache: 'dragonfly',
      messaging: 'redpanda',
      auth: 'jwt',
      storage: 's3',
      priorities: ['performance', 'scalability', 'availability'],
    },
    explanation:
      'Geno AI architects an ultra-low latency event-driven engine with Rust matching ring buffer, Redpanda C++ streaming, and ClickHouse columnar time-series storage.',
  },
  {
    id: 'realtime-collab-crdt',
    title: 'Real-Time Collaborative Canvas (Figma / Miro)',
    category: 'Real-Time',
    prompt:
      'Create a real-time collaborative whiteboard with WebSockets, CRDT synchronization (Yjs), NATS JetStream pub/sub, and Supabase PostgreSQL.',
    inferredConfig: {
      projectType: 'collaborative_tool',
      scale: '100K-1M',
      traffic: 'high',
      architecture: 'event_driven',
      database: 'supabase',
      databaseStrategy: 'database_per_service',
      cloud: 'cloudflare',
      containerization: 'docker',
      orchestration: 'cloudflare_workers',
      communication: 'events',
      cache: 'cloudflare_kv',
      messaging: 'nats',
      auth: 'supabase_auth',
      storage: 'cloudflare_r2',
      priorities: ['performance', 'maintainability', 'scalability'],
    },
    explanation:
      'Geno AI pairs Cloudflare Workers Edge with NATS JetStream pub/sub and CRDT state synchronizers to provide live cursor and object updates with zero lag.',
  },
  {
    id: 'digital-banking',
    title: 'Digital Banking & Payment Gateway',
    category: 'Finance',
    prompt:
      'Design a secure digital banking and card payment processor with multi-region AWS RDS PostgreSQL, Kafka event streaming, and OAuth2 security.',
    inferredConfig: {
      projectType: 'fintech',
      scale: '100K-1M',
      traffic: 'high',
      architecture: 'event_driven',
      database: 'postgresql',
      databaseStrategy: 'database_per_service',
      cloud: 'aws',
      containerization: 'docker',
      orchestration: 'eks',
      communication: 'events',
      cache: 'redis',
      messaging: 'kafka',
      auth: 'oauth2',
      storage: 's3',
      priorities: ['security', 'scalability', 'performance'],
    },
    explanation:
      'Geno AI configures Event-Driven Architecture with Kafka messaging and isolated PostgreSQL ledgers to guarantee strict transaction consistency and audit logging.',
  },
  {
    id: 'uber-logistics',
    title: 'On-Demand Realtime Ride & Logistics Engine',
    category: 'Logistics',
    prompt:
      'Create an on-demand ride-hailing and delivery platform with real-time geospatial driver tracking, WebSockets, microservices on Kubernetes, and high availability on Google Cloud.',
    inferredConfig: {
      projectType: 'food_delivery',
      scale: '100K-1M',
      traffic: 'high',
      architecture: 'microservices',
      database: 'mongodb',
      databaseStrategy: 'database_per_service',
      cloud: 'gcp',
      containerization: 'docker',
      orchestration: 'gke',
      communication: 'grpc',
      cache: 'redis',
      messaging: 'google_pubsub',
      auth: 'oauth2',
      storage: 'google_cloud_storage',
      priorities: ['scalability', 'availability', 'performance'],
    },
    explanation:
      'Geno AI recommends Microservices on GKE with gRPC and Geospatial document stores for real-time location streaming and dispatching algorithms.',
  },
  {
    id: 'telehealth-hipaa',
    title: 'HIPAA-Compliant Telehealth Ecosystem',
    category: 'Healthcare',
    prompt:
      'Design a HIPAA-compliant medical telehealth platform with WebRTC video consultations, encrypted patient health records (EHR) on PostgreSQL, and audit-logged JWT authorization.',
    inferredConfig: {
      projectType: 'healthcare',
      scale: '10K-100K',
      traffic: 'moderate',
      architecture: 'modular_monolith',
      database: 'postgresql',
      databaseStrategy: 'shared',
      cloud: 'aws',
      containerization: 'docker',
      orchestration: 'ecs',
      communication: 'rest',
      cache: 'redis',
      messaging: 'aws_sqs',
      auth: 'oauth2',
      storage: 's3',
      priorities: ['security', 'maintainability', 'availability'],
    },
    explanation:
      'Geno AI configures a Modular Monolith on AWS with end-to-end encrypted RDS and tight compliance boundaries to minimize regulatory audit complexity.',
  },
];

export function GenoAIPage() {
  const navigate = useNavigate();
  const { updateConfig } = useConfigStore();
  const { setResult } = useArchitectureStore();
  const addToast = useToastStore((s) => s.addToast);

  const [promptText, setPromptText] = useState('');
  const [activePreset, setActivePreset] = useState<PresetPrompt>(PRESET_PROMPTS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSelectPreset = (preset: PresetPrompt) => {
    setActivePreset(preset);
    setPromptText(preset.prompt);
    setValidationError(null);
    addToast('info', `Loaded prompt for ${preset.title}`);
  };

  const handleCustomPromptChange = (val: string) => {
    setPromptText(val);
    if (val.trim().length >= 5) {
      setValidationError(null);
    }
    const lower = val.toLowerCase();

    let pType: ProjectType = 'saas';
    if (lower.includes('rag') || lower.includes('ai') || lower.includes('llm') || lower.includes('vector')) pType = 'ai_agent';
    else if (lower.includes('trading') || lower.includes('exchange') || lower.includes('order book') || lower.includes('crypto')) pType = 'crypto_exchange';
    else if (lower.includes('collab') || lower.includes('crdt') || lower.includes('canvas') || lower.includes('whiteboard')) pType = 'collaborative_tool';
    else if (lower.includes('analytics') || lower.includes('telemetry') || lower.includes('clickhouse')) pType = 'analytics_pipeline';
    else if (lower.includes('shop') || lower.includes('e-commerce') || lower.includes('store') || lower.includes('cart')) pType = 'ecommerce';
    else if (lower.includes('trade') || lower.includes('bank') || lower.includes('fintech') || lower.includes('pay')) pType = 'fintech';
    else if (lower.includes('health') || lower.includes('doctor') || lower.includes('medical') || lower.includes('hospital')) pType = 'healthcare';
    else if (lower.includes('stream') || lower.includes('video') || lower.includes('audio') || lower.includes('movie')) pType = 'streaming';
    else if (lower.includes('food') || lower.includes('deliver') || lower.includes('ride') || lower.includes('uber')) pType = 'food_delivery';
    else if (lower.includes('learn') || lower.includes('course') || lower.includes('education') || lower.includes('school')) pType = 'education';
    else if (lower.includes('sensor') || lower.includes('device') || lower.includes('iot')) pType = 'iot';

    let arch: ArchitectureStyle = 'auto';
    if (pType === 'ai_agent' || lower.includes('rag')) arch = 'rag_ai_pipeline';
    else if (lower.includes('cqrs')) arch = 'cqrs';
    else if (lower.includes('clean architecture') || lower.includes('hexagonal')) arch = 'clean_architecture';
    else if (lower.includes('edge') || lower.includes('workers')) arch = 'edge_computing';
    else if (lower.includes('microservice')) arch = 'microservices';
    else if (lower.includes('event') || lower.includes('kafka') || lower.includes('redpanda')) arch = 'event_driven';
    else if (lower.includes('serverless') || lower.includes('lambda')) arch = 'serverless';
    else if (lower.includes('monolith')) arch = 'modular_monolith';

    let cloud: CloudProvider = 'aws';
    if (lower.includes('cloudflare') || arch === 'edge_computing') cloud = 'cloudflare';
    else if (lower.includes('gcp') || lower.includes('google')) cloud = 'gcp';
    else if (lower.includes('azure') || lower.includes('microsoft')) cloud = 'azure';

    let db: DatabaseType = 'postgresql';
    if (lower.includes('pinecone') || pType === 'ai_agent') db = 'pinecone';
    else if (lower.includes('pgvector')) db = 'pgvector';
    else if (lower.includes('qdrant')) db = 'qdrant';
    else if (lower.includes('clickhouse') || pType === 'analytics_pipeline') db = 'clickhouse';
    else if (lower.includes('cockroach')) db = 'cockroachdb';
    else if (lower.includes('scylla')) db = 'scylladb';
    else if (lower.includes('supabase')) db = 'supabase';
    else if (lower.includes('mongo')) db = 'mongodb';
    else if (lower.includes('dynamo')) db = 'dynamodb';
    else if (lower.includes('cassandra')) db = 'cassandra';
    else if (lower.includes('mysql')) db = 'mysql';

    let messaging: MessagingType = 'auto';
    if (lower.includes('redpanda')) messaging = 'redpanda';
    else if (lower.includes('nats')) messaging = 'nats';
    else if (lower.includes('kafka')) messaging = 'kafka';
    else if (lower.includes('rabbit')) messaging = 'rabbitmq';
    else if (lower.includes('sqs')) messaging = 'aws_sqs';
    else if (lower.includes('pubsub') || lower.includes('pub/sub')) messaging = 'google_pubsub';

    const customInferred: Partial<ProjectConfig> = {
      projectType: pType,
      architecture: arch,
      cloud,
      database: db,
      messaging,
      scale: lower.includes('million') || lower.includes('500k') ? '1M+' : '100K-1M',
      traffic: lower.includes('spike') || lower.includes('unpredictable') ? 'unpredictable' : 'high',
      communication: lower.includes('grpc') ? 'grpc' : lower.includes('graphql') ? 'graphql' : lower.includes('websocket') ? 'events' : 'rest',
      cache: lower.includes('dragonfly') ? 'dragonfly' : 'redis',
    };

    setActivePreset({
      id: 'custom',
      title: 'Custom Prompt Architecture',
      category: 'Custom AI',
      prompt: val,
      inferredConfig: customInferred,
      explanation: `Geno AI evaluated your requirements: ${pType.toUpperCase()} domain, ${arch.replace('_', ' ').toUpperCase()} style, on ${cloud.toUpperCase()} with ${db.toUpperCase()} datastore.`,
    });
  };

  const handleGenerate = async () => {
    const text = promptText.trim();
    if (!text || text.length < 5) {
      setValidationError('Please type your system requirements or click one of the example prompts below.');
      addToast('warning', 'Please write your system requirements prompt before generating.');
      return;
    }

    setValidationError(null);
    setIsGenerating(true);
    setGenerationStep('Connecting to Geno AI Engine & Normalizing Requirements...');

    try {
      setTimeout(() => setGenerationStep('Evaluating Decision Records & Multi-AZ Topology...'), 400);
      setTimeout(() => setGenerationStep('Synthesizing ReactFlow Nodes & Bezier Connections...'), 800);

      const result: ArchitectureResult = await api.generateWithGeno(text);

      updateConfig(result.config);
      setResult(result);

      addToast('success', `Geno AI synthesized architecture (${result.graph.nodes.length} components, Score: ${result.score.overall}/100)`);
      navigate('/architecture');
    } catch (err: unknown) {
      console.warn('Backend call fallback:', err);
      try {
        const fallbackResult = await mockApi.generateWithGeno(text);
        updateConfig(fallbackResult.config);
        setResult(fallbackResult);
        addToast('success', `Geno AI synthesized architecture (${fallbackResult.graph.nodes.length} components, Score: ${fallbackResult.score.overall}/100)`);
      } catch (fallbackErr) {
        console.error('Fallback generation failed:', fallbackErr);
        updateConfig(activePreset.inferredConfig);
      }
      navigate('/architecture');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] bg-surface px-4 py-8 sm:px-6 lg:px-8">
      <AnimatedGrid />

      <div className="relative mx-auto max-w-[1200px]">
        {/* Geno AI Hero Header */}
        <div className="mb-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 rounded-full border border-accent-500/40 bg-accent-500/10 px-4 py-1.5 text-xs font-bold text-accent-500 shadow-[0_0_20px_rgba(6,182,212,0.25)]"
          >
            <Bot size={16} className="text-accent-400" />
            <span>GENO AI ARCHITECTURE STUDIO</span>
            <span className="rounded bg-accent-500 px-1.5 py-0.5 text-[9px] font-extrabold text-white">
              v2.0
            </span>
          </motion.div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-content-primary sm:text-4xl lg:text-5xl">
            Describe what you want to build. <br className="hidden sm:inline" />
            <span className="accent-gradient">Geno AI architects the entire system.</span>
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm text-content-secondary sm:text-base">
            No manual wizard clicks needed. Type natural language requirements for AI Agents, High-Frequency Trading,
            Realtime CRDT Tools, or Microservices. Geno AI outputs validated architectures with ADRs and quantified scores.
          </p>
        </div>

        {/* ChatGPT-Style Prompt Input Box */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className={`relative mx-auto mb-10 max-w-4xl rounded-2xl sm:rounded-3xl border bg-surface-elevated/95 p-3 sm:p-4 shadow-[0_0_40px_rgba(6,182,212,0.12)] backdrop-blur-xl transition-all ${
            validationError
              ? 'border-error ring-2 ring-error/30 shadow-[0_0_30px_rgba(239,68,68,0.25)]'
              : 'border-border focus-within:border-accent-500 focus-within:ring-2 focus-within:ring-accent-500/30'
          }`}
        >
          <div className="relative flex flex-col">
            <textarea
              rows={3}
              value={promptText}
              disabled={isGenerating}
              onChange={(e) => handleCustomPromptChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
              placeholder="Type your system requirements here (e.g. Build an AI Copilot with RAG vector search, or an ultra-low latency crypto matching engine)..."
              className="w-full resize-none border-none bg-transparent px-3 py-2 text-sm font-medium text-content-primary placeholder:text-content-muted focus:outline-none focus:ring-0 disabled:opacity-60 transition-all sm:text-base"
            />

            {/* Bottom Bar inside the Text Field (ChatGPT style) */}
            <div className="mt-2 flex items-center justify-between px-2 pt-2 border-t border-border/40">
              <div className="flex items-center gap-2 text-[11px] text-content-muted">
                <Sparkles size={13} className="text-accent-500" />
                <span className="hidden sm:inline">Press Enter ↵ to generate • Shift + Enter for new line</span>
                <span className="sm:hidden">Natural language prompt</span>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating || !promptText.trim()}
                aria-label="Generate Architecture"
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold text-white transition-all shadow-md ${
                  promptText.trim() && !isGenerating
                    ? 'bg-accent-500 hover:bg-accent-400 shadow-accent-500/30 hover:scale-[1.02] active:scale-[0.98]'
                    : 'bg-accent-500/40 opacity-50 cursor-not-allowed'
                }`}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" />
                    <span>Synthesizing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    <span>Generate</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Validation Error Message */}
          {validationError && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2 flex items-center gap-1.5 px-2 text-xs font-medium text-error"
            >
              <AlertCircle size={14} />
              <span>{validationError}</span>
            </motion.div>
          )}

          {/* Generation Progress Overlay */}
          <AnimatePresence>
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl sm:rounded-3xl bg-surface/90 backdrop-blur-md border border-accent-500/50 z-10"
              >
                <RefreshCw size={24} className="animate-spin text-accent-500 mb-2" />
                <div className="text-xs font-bold text-content-primary">{generationStep}</div>
                <div className="text-[11px] font-mono text-accent-400 mt-1">Generating canonical architecture model...</div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Try Example Prompts (Clean responsive grid) */}
        <div className="mx-auto max-w-4xl">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-content-primary flex items-center gap-2">
              <span>Try Example Prompts</span>
              <span className="text-xs font-normal text-content-muted">(Click to load)</span>
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PRESET_PROMPTS.map((preset) => {
              const isSelected = activePreset.id === preset.id;
              return (
                <motion.button
                  key={preset.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectPreset(preset)}
                  className={`flex flex-col gap-2.5 rounded-2xl border p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? 'border-accent-500 bg-accent-500/10 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
                      : 'border-border bg-surface-elevated hover:border-border-strong hover:bg-surface-overlay'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-content-primary">{preset.title}</span>
                    {isSelected && (
                      <div className="h-2 w-2 rounded-full bg-accent-500" />
                    )}
                  </div>
                  <p className="text-xs text-content-secondary line-clamp-2 leading-relaxed">
                    {preset.prompt}
                  </p>
                  <div className="mt-auto pt-1 flex items-center justify-between text-[11px] text-content-muted">
                    <span className="rounded bg-surface-inset px-2 py-0.5 font-mono">{preset.category}</span>
                    <span className="text-accent-500 font-semibold flex items-center gap-1">
                      Use prompt <ArrowRight size={10} />
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

