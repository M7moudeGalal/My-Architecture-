import { useState } from 'react';
import { ReactFlowProvider } from 'reactflow';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import { SidebarProvider } from '@/components/ui/sidebar';
import { WorkspaceToolbar } from '@/components/free-workspace/WorkspaceToolbar';
import { ComponentLibrary } from '@/components/free-workspace/ComponentLibrary';
import { FreeWorkspaceCanvas } from '@/components/free-workspace/FreeWorkspaceCanvas';
import { InspectorPanel } from '@/components/free-workspace/InspectorPanel';
import { CommandPalette } from '@/components/free-workspace/CommandPalette';
import { TemplatesModal } from '@/components/free-workspace/TemplatesModal';
import { ExportModal } from '@/components/free-workspace/ExportModal';
import { GenoAnalysisDrawer } from '@/components/free-workspace/GenoAnalysisDrawer';
import { ConvertToArchitectureModal } from '@/components/free-workspace/ConvertToArchitectureModal';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { cn } from '@/utils/cn';

export function FreeWorkspacePage() {
  const [isLibraryOpen, setIsLibraryOpen] = useState(true);
  const [isInspectorOpen, setIsInspectorOpen] = useState(true);
  const doc = useFreeWorkspaceStore((s) => s.doc);

  return (
    <ReactFlowProvider>
      <SidebarProvider defaultOpen={isLibraryOpen} onOpenChange={setIsLibraryOpen}>
        <div className="flex h-screen w-screen flex-col overflow-hidden bg-background-primary select-none text-content-primary">
          {/* Top Menubar & Validation Status Bar */}
          <WorkspaceToolbar />

          {/* Sub-Header with Breadcrumb & Quick Controls */}
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-border/60 bg-surface-card/60 px-3 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsLibraryOpen(!isLibraryOpen)}
                title={isLibraryOpen ? 'Collapse Component Library (Ctrl+B)' : 'Expand Component Library (Ctrl+B)'}
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-content-tertiary shadow-sm transition-all hover:bg-surface-elevated hover:text-content-primary hover:border-cyan-500/40',
                  isLibraryOpen && 'text-cyan-400 border-cyan-500/30'
                )}
              >
                {isLibraryOpen ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
              </button>

              <Separator orientation="vertical" className="h-4" />

              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden sm:inline-flex">
                    <BreadcrumbLink href="#">My Architecture</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden sm:inline-block" />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="#">Free Workspace</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="flex items-center gap-1.5 text-cyan-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {doc.nodes.length} Components, {doc.edges.length} Connections
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsInspectorOpen(!isInspectorOpen)}
                title={isInspectorOpen ? 'Collapse Inspector (Ctrl+I)' : 'Expand Inspector (Ctrl+I)'}
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-content-tertiary shadow-sm transition-all hover:bg-surface-elevated hover:text-content-primary hover:border-cyan-500/40',
                  isInspectorOpen && 'text-cyan-400 border-cyan-500/30'
                )}
              >
                {isInspectorOpen ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
              </button>
            </div>
          </div>

          {/* Main 3-Column Studio Workspace with Fluid Spring Sliding Bars */}
          <div className="relative flex flex-1 overflow-hidden">
            {/* Left: Component Library Slide Bar */}
            <AnimatePresence initial={false}>
              {isLibraryOpen && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 288, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full shrink-0 overflow-hidden z-20"
                >
                  <ComponentLibrary />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Center: Infinite Canvas */}
            <div className="relative flex-1 h-full overflow-hidden">
              <FreeWorkspaceCanvas />
            </div>

            {/* Right: Properties & Layers Inspector Slide Bar */}
            <AnimatePresence initial={false}>
              {isInspectorOpen && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 320, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full shrink-0 overflow-hidden z-20"
                >
                  <InspectorPanel />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Modals, Drawers & Overlays */}
          <CommandPalette />
          <TemplatesModal />
          <ExportModal />
          <GenoAnalysisDrawer />
          <ConvertToArchitectureModal />
        </div>
      </SidebarProvider>
    </ReactFlowProvider>
  );
}

export default FreeWorkspacePage;
