import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PanelLeft, ChevronRight, ChevronsUpDown, LucideIcon } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/utils/cn';

interface SidebarContextType {
  state: 'expanded' | 'collapsed';
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
}

const SidebarContext = React.createContext<SidebarContextType | null>(null);

export function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return context;
}

export function SidebarProvider({
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [openMobile, setOpenMobile] = React.useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (value: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(value);
      }
      onOpenChange?.(value);
    },
    [isControlled, onOpenChange]
  );

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile((prev) => !prev);
    } else {
      setOpen(!open);
    }
  }, [isMobile, open, setOpen]);

  const state = open ? 'expanded' : 'collapsed';

  return (
    <SidebarContext.Provider
      value={{
        state,
        open,
        setOpen,
        openMobile,
        setOpenMobile,
        isMobile,
        toggleSidebar,
      }}
    >
      <div
        data-state={state}
        data-collapsible={open ? '' : 'icon'}
        className={cn('group/sidebar-wrapper relative flex min-h-screen w-full bg-surface', className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export function Sidebar({
  side = 'left',
  variant = 'sidebar',
  collapsible = 'icon',
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  side?: 'left' | 'right';
  variant?: 'sidebar' | 'floating' | 'inset';
  collapsible?: 'offcanvas' | 'icon' | 'none';
}) {
  const { open, isMobile, state } = useSidebar();

  const width = collapsible === 'none' ? 288 : open ? 288 : collapsible === 'icon' ? 56 : 0;

  return (
    <motion.aside
      data-state={state}
      data-collapsible={open ? '' : collapsible}
      data-side={side}
      initial={false}
      animate={{
        width,
        opacity: width === 0 ? 0 : 1,
      }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'group/sidebar relative flex flex-col shrink-0 overflow-hidden border-r border-border bg-surface-elevated/95 backdrop-blur-md z-30 transition-[background-color,border-color]',
        side === 'right' && 'border-r-0 border-l',
        className
      )}
      {...(props as any)}
    >
      <div className="flex h-full w-72 flex-col">{children}</div>
    </motion.aside>
  );
}

export function SidebarTrigger({
  className,
  onClick,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { toggleSidebar, open } = useSidebar();

  return (
    <button
      type="button"
      data-sidebar="trigger"
      onClick={(e) => {
        onClick?.(e);
        toggleSidebar();
      }}
      title={open ? 'Collapse Sidebar' : 'Expand Sidebar'}
      className={cn(
        'flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface-card text-content-tertiary shadow-sm transition-all hover:bg-surface hover:text-content-primary hover:border-cyan-500/40',
        className
      )}
      {...props}
    >
      <PanelLeft size={14} className={cn('transition-transform duration-200', !open && 'rotate-180 text-cyan-400')} />
      <span className="sr-only">Toggle Sidebar</span>
    </button>
  );
}

export function SidebarRail({ className, ...props }: React.HTMLAttributes<HTMLButtonElement>) {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      type="button"
      data-sidebar="rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      className={cn(
        'absolute inset-y-0 right-0 z-20 hidden w-1 cursor-w-resize transition-all hover:bg-cyan-500/40 sm:block group-data-[collapsible=icon]/sidebar:cursor-e-resize',
        className
      )}
      {...(props as any)}
    />
  );
}

export function SidebarInset({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'relative flex min-h-screen flex-1 flex-col bg-surface overflow-hidden transition-[margin] duration-250 ease-out',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function SidebarHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-sidebar="header"
      className={cn('flex flex-col gap-2 p-2 border-b border-border/60', className)}
      {...props}
    />
  );
}

export function SidebarFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-sidebar="footer"
      className={cn('flex flex-col gap-2 p-2 border-t border-border/60 mt-auto', className)}
      {...props}
    />
  );
}

export function SidebarContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-sidebar="content"
      className={cn('flex flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden p-2', className)}
      {...props}
    />
  );
}

export function SidebarGroup({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-sidebar="group"
      className={cn('relative flex w-full min-w-0 flex-col p-1', className)}
      {...props}
    />
  );
}

export function SidebarGroupLabel({
  className,
  asChild = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { asChild?: boolean }) {
  return (
    <div
      data-sidebar="group-label"
      className={cn(
        'flex h-7 shrink-0 items-center px-2 text-[10px] font-bold uppercase tracking-wider text-content-tertiary transition-opacity',
        'group-data-[collapsible=icon]/sidebar:opacity-0',
        className
      )}
      {...props}
    />
  );
}

export function SidebarMenu({ className, ...props }: React.HTMLAttributes<HTMLUListElement>) {
  return (
    <ul
      data-sidebar="menu"
      className={cn('flex w-full min-w-0 flex-col gap-0.5', className)}
      {...props}
    />
  );
}

export function SidebarMenuItem({ className, ...props }: React.HTMLAttributes<HTMLLIElement>) {
  return (
    <li
      data-sidebar="menu-item"
      className={cn('group/menu-item relative list-none', className)}
      {...props}
    />
  );
}

export interface SidebarMenuButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  isActive?: boolean;
  tooltip?: string;
  size?: 'default' | 'sm' | 'lg';
}

export const SidebarMenuButton = React.forwardRef<HTMLButtonElement, SidebarMenuButtonProps>(
  ({ className, isActive, size = 'default', asChild = false, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        data-sidebar="menu-button"
        data-active={isActive}
        className={cn(
          'peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-lg p-2 text-left text-xs font-medium outline-none transition-all',
          'hover:bg-surface hover:text-content-primary focus-visible:ring-1 focus-visible:ring-cyan-400',
          'active:bg-surface-elevated active:scale-[0.99]',
          isActive && 'bg-cyan-500/10 text-cyan-300 font-semibold border border-cyan-500/30 shadow-sm',
          size === 'sm' && 'h-7 text-xs px-2',
          size === 'default' && 'h-8 text-xs px-2.5',
          size === 'lg' && 'h-11 text-sm px-3',
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
SidebarMenuButton.displayName = 'SidebarMenuButton';

export function SidebarMenuSub({ className, ...props }: React.HTMLAttributes<HTMLUListElement>) {
  return (
    <ul
      data-sidebar="menu-sub"
      className={cn(
        'mx-3.5 flex min-w-0 flex-col gap-0.5 border-l border-border/70 px-2.5 py-0.5',
        'group-data-[collapsible=icon]/sidebar:hidden',
        className
      )}
      {...props}
    />
  );
}

export function SidebarMenuSubItem({ className, ...props }: React.HTMLAttributes<HTMLLIElement>) {
  return <li className={cn('list-none', className)} {...props} />;
}

export function SidebarMenuSubButton({
  asChild,
  className,
  isActive,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean; isActive?: boolean }) {
  return (
    <button
      data-sidebar="menu-sub-button"
      data-active={isActive}
      className={cn(
        'flex h-7 w-full min-w-0 items-center gap-2 overflow-hidden rounded-md px-2 text-left text-[11px] text-content-secondary outline-none transition-all hover:bg-surface hover:text-content-primary',
        isActive && 'bg-cyan-500/10 text-cyan-300 font-semibold',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function SidebarMenuAction({
  className,
  showOnHover = false,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { showOnHover?: boolean }) {
  return (
    <button
      data-sidebar="menu-action"
      className={cn(
        'absolute right-1 top-1.5 flex h-5 w-5 items-center justify-center rounded-md p-0 text-content-tertiary outline-none transition-opacity hover:bg-surface hover:text-content-primary',
        showOnHover && 'opacity-0 group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100',
        className
      )}
      {...props}
    />
  );
}
