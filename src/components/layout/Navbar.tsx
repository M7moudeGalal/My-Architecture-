import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Boxes, Home, Plus, Sparkles, Bot, Shapes, BookOpen } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/geno-ai', label: 'Geno AI', icon: Bot, isAi: true },
  { to: '/create', label: 'Create', icon: Plus },
  { to: '/free-workspace', label: 'Free Workspace', icon: Shapes },
  { to: '/tutorial', label: 'Tutorial', icon: BookOpen },
];

export function Navbar() {
  const navigate = useNavigate();

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-30 border-b border-border glass"
    >
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <button onClick={() => navigate('/')} className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-accent-500/20 to-accent-600/10 border border-accent-500/30 shadow-[0_0_12px_rgba(6,182,212,0.2)] group-hover:scale-105 transition-transform">
              <Boxes size={18} className="text-accent-400" />
            </div>
            <span className="text-sm font-bold tracking-tight text-content-primary">
              My Architecture
            </span>
          </button>

          <div className="hidden items-center gap-1.5 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-medium transition-all',
                    item.isAi && 'text-accent-500 font-semibold',
                    isActive
                      ? 'text-content-primary'
                      : 'text-content-muted hover:text-content-secondary',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="nav-active"
                        className={cn(
                          'absolute inset-0 rounded-xl bg-surface-inset border border-border/80',
                          item.isAi && 'border-accent-500/30 bg-accent-500/10',
                        )}
                        transition={{ type: 'spring', stiffness: 350, damping: 26 }}
                      />
                    )}
                    <item.icon
                      size={15}
                      className={cn(
                        'relative z-10',
                        item.isAi && 'text-accent-400 animate-pulse',
                      )}
                    />
                    <span className="relative z-10">{item.label}</span>
                    {item.isAi && (
                      <span className="relative z-10 rounded bg-gradient-to-r from-accent-500 to-cyan-400 px-1 py-0.2 text-[9px] font-extrabold text-white uppercase shadow-sm">
                        AI
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button
            size="sm"
            onClick={() => navigate('/geno-ai')}
            className="gap-1.5 font-bold shadow-md shadow-accent-500/20"
          >
            <Sparkles size={14} />
            <span>Ask Geno AI</span>
          </Button>
        </div>
      </div>
    </motion.nav>
  );
}
