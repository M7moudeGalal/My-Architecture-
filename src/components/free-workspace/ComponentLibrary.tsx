import { useState, useMemo } from 'react';
import {
  Search,
  ChevronRight,
  Shapes,
  Monitor,
  Boxes,
  Database,
  Radio,
  BrainCircuit,
  ShieldCheck,
  Activity,
  Plus,
} from 'lucide-react';
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from '@/components/ui/collapsible';
import { CATALOG_CATEGORIES, ALL_CATALOG_ITEMS } from '@/utils/freeWorkspaceCatalog';
import type { ComponentCatalogItem } from '@/types/freeWorkspace';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { cn } from '@/utils/cn';

const CATEGORY_ICONS: Record<string, typeof Shapes> = {
  shapes_containers: Shapes,
  clients: Monitor,
  compute: Boxes,
  databases: Database,
  messaging: Radio,
  ai_ml: BrainCircuit,
  security: ShieldCheck,
  observability: Activity,
};

export function ComponentLibrary() {
  const addNode = useFreeWorkspaceStore((s) => s.addNode);
  const [search, setSearch] = useState('');
  const [activeCloudFilter, setActiveCloudFilter] = useState<'all' | 'aws' | 'azure' | 'gcp' | 'shapes'>('all');

  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    shapes_containers: true,
    clients: true,
    compute: true,
    databases: true,
    messaging: true,
    ai_ml: false,
    security: false,
    observability: false,
  });

  const toggleCategory = (catId: string) => {
    setOpenCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const filteredCategories = useMemo(() => {
    return CATALOG_CATEGORIES.map((cat) => {
      const filteredItems = cat.items.filter((item) => {
        const matchesSearch =
          search === '' ||
          item.name.toLowerCase().includes(search.toLowerCase()) ||
          item.subtitle.toLowerCase().includes(search.toLowerCase()) ||
          item.technology.toLowerCase().includes(search.toLowerCase()) ||
          item.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));

        const matchesCloud =
          activeCloudFilter === 'all' ||
          (activeCloudFilter === 'shapes' && (item.category === 'shape' || item.category === 'container' || item.category === 'annotation')) ||
          (activeCloudFilter !== 'shapes' && (!item.cloudProvider || item.cloudProvider === activeCloudFilter || item.cloudProvider === 'generic'));

        return matchesSearch && matchesCloud;
      });

      return {
        ...cat,
        items: filteredItems,
      };
    }).filter((cat) => cat.items.length > 0);
  }, [search, activeCloudFilter]);

  const onDragStart = (e: React.DragEvent, item: ComponentCatalogItem) => {
    e.dataTransfer.setData('application/free-workspace-item', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleQuickAdd = (item: ComponentCatalogItem) => {
    const isContainer = item.category === 'container' || item.shapeType === 'container';
    const isAnnotation = item.category === 'annotation' || item.shapeType === 'annotation';

    addNode({
      data: {
        id: '',
        name: item.name,
        subtitle: item.subtitle,
        category: item.category,
        technology: item.technology,
        cloudProvider: item.cloudProvider,
        shapeType: item.shapeType,
        containerType: item.containerType,
        icon: item.defaultIcon,
        width: isContainer ? 380 : undefined,
        height: isContainer ? 240 : undefined,
      },
    });
  };

  return (
    <div className="flex h-full w-72 flex-col border-r border-border bg-surface-elevated/90 backdrop-blur-md">
      {/* Header & Search */}
      <div className="border-b border-border/70 p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-content-primary">
            <Boxes size={14} className="text-cyan-400" />
            <span>Component Library</span>
          </div>
          <span className="text-[10px] text-content-tertiary">{ALL_CATALOG_ITEMS.length} items</span>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-2.5 text-content-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search components, clouds, shapes..."
            className="w-full rounded-lg border border-border bg-surface-inset py-1.5 pl-8 pr-3 text-xs text-content-primary placeholder:text-content-muted outline-none transition-all focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
          />
        </div>

        {/* Filter Pills */}
        <div className="mt-2 flex gap-1 overflow-x-auto pb-0.5 scrollbar-none">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'shapes', label: 'Shapes' },
              { id: 'aws', label: 'AWS' },
              { id: 'azure', label: 'Azure' },
              { id: 'gcp', label: 'GCP' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveCloudFilter(tab.id)}
              className={cn(
                'rounded-md px-2 py-1 text-[10px] font-semibold transition-all',
                activeCloudFilter === tab.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-surface-inset text-content-tertiary hover:bg-surface hover:text-content-secondary border border-border/40'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Accordion List with Radix-Style Collapsibles */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {filteredCategories.map((cat) => {
          const isOpen = !!openCategories[cat.id] || search !== '';
          const IconComp = CATEGORY_ICONS[cat.id] || Boxes;

          return (
            <Collapsible
              key={cat.id}
              open={isOpen}
              onOpenChange={() => toggleCategory(cat.id)}
              className="rounded-xl border border-border/60 bg-surface-card/60 overflow-hidden transition-all hover:border-border"
            >
              {/* Category Header */}
              <CollapsibleTrigger className="group/cat flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-content-secondary hover:bg-white/5">
                <div className="flex items-center gap-2">
                  <IconComp size={13} className="text-cyan-400" />
                  <span>{cat.name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-content-tertiary">({cat.items.length})</span>
                  <ChevronRight
                    size={13}
                    className="transition-transform duration-300 group-data-[state=open]/collapsible:rotate-90 text-content-muted"
                  />
                </div>
              </CollapsibleTrigger>

              {/* Category Items */}
              <CollapsibleContent>
                <div className="grid grid-cols-1 gap-1 p-1.5 pt-0 border-t border-border/40">
                  {cat.items.map((item) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, item)}
                      onClick={() => handleQuickAdd(item)}
                      className="group/item flex cursor-grab items-center justify-between rounded-lg border border-border/30 bg-surface-elevated/70 p-2 text-left transition-all hover:border-cyan-500/50 hover:bg-cyan-950/20 active:cursor-grabbing"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-medium text-content-primary group-hover/item:text-cyan-300">
                            {item.name}
                          </span>
                          {item.cloudProvider && item.cloudProvider !== 'generic' && (
                            <span className="shrink-0 rounded bg-cyan-950 px-1 text-[8px] font-bold uppercase text-cyan-400 border border-cyan-800">
                              {item.cloudProvider}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[10px] text-content-tertiary">{item.subtitle}</p>
                      </div>

                      <button
                        title="Click or drag to add to canvas"
                        className="opacity-0 group-hover/item:opacity-100 shrink-0 ml-1 rounded p-1 text-content-tertiary hover:bg-cyan-500/20 hover:text-cyan-300 transition-opacity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}

        {filteredCategories.length === 0 && (
          <div className="p-6 text-center text-xs text-content-tertiary">
            No components match your filter.
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="border-t border-border/70 p-2.5 text-[10px] text-content-tertiary flex items-center justify-between">
        <span>💡 Drag & drop or click to add</span>
        <span className="text-cyan-400 font-medium">Free Mode</span>
      </div>
    </div>
  );
}
