import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useConfigStore } from '@/store/configStore';
import { useArchitecture } from '@/hooks/useArchitecture';
import { Button } from '@/components/ui/Button';
import { ProgressIndicator } from '@/components/configuration/ProgressIndicator';
import { StepProject } from '@/components/configuration/steps/StepProject';
import { StepScale } from '@/components/configuration/steps/StepScale';
import { StepArchitecture } from '@/components/configuration/steps/StepArchitecture';
import { StepData } from '@/components/configuration/steps/StepData';
import { StepInfrastructure } from '@/components/configuration/steps/StepInfrastructure';
import { StepCommunication } from '@/components/configuration/steps/StepCommunication';
import { StepPriorities } from '@/components/configuration/steps/StepPriorities';
import { StepReview } from '@/components/configuration/steps/StepReview';

const WIZARD_STEPS = [
  'Project', 'Scale', 'Architecture', 'Data', 'Infrastructure',
  'Communication', 'Priorities', 'Review',
];

export function CreateArchitecturePage() {
  const { currentStep, nextStep, prevStep, setStep, config } = useConfigStore();
  const { generate } = useArchitecture();
  const navigate = useNavigate();

  const isLastStep = currentStep === WIZARD_STEPS.length - 1;

  const handleGenerate = async () => {
    navigate('/architecture');
    generate();
  };

  const stepComponents = [
    <StepProject key="project" />,
    <StepScale key="scale" />,
    <StepArchitecture key="arch" />,
    <StepData key="data" />,
    <StepInfrastructure key="infra" />,
    <StepCommunication key="comm" />,
    <StepPriorities key="prio" />,
    <StepReview key="review" />,
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-content-primary">Create Architecture</h1>
        <p className="mt-1 text-sm text-content-secondary">
          Configure your project requirements step by step.
        </p>
      </div>

      <div className="mb-8 rounded-xl border border-border bg-surface-elevated p-3">
        <ProgressIndicator
          steps={WIZARD_STEPS}
          currentStep={currentStep}
          onStepClick={setStep}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="min-h-[400px] rounded-xl border border-border bg-surface p-6 sm:p-8"
        >
          {stepComponents[currentStep]}
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex items-center justify-between">
        <Button
          variant="secondary"
          onClick={prevStep}
          disabled={currentStep === 0}
        >
          <ArrowLeft size={16} />
          Back
        </Button>

        <div className="flex items-center gap-2 text-xs text-content-muted">
          Step {currentStep + 1} of {WIZARD_STEPS.length}
        </div>

        {isLastStep ? (
          <Button onClick={handleGenerate}>
            <Sparkles size={16} />
            Generate Architecture
          </Button>
        ) : (
          <Button onClick={nextStep}>
            Next
            <ArrowRight size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}
