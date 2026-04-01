import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CompassIcon,
  LayersIcon,
  FolderIcon,
  LightningIcon,
  CaptureIcon,
  LockIcon,
  ReflectIcon,
  SettingsIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '../icons';

const navItems = [
  { to: '/', label: 'Compass', icon: CompassIcon },
  { to: '/domains', label: 'Domains', icon: LayersIcon },
  { to: '/projects', label: 'Projects', icon: FolderIcon },
  { to: '/today', label: 'Today', icon: LightningIcon },
  { to: '/capture', label: 'Capture', icon: CaptureIcon },
  { to: '/vault', label: 'Vault', icon: LockIcon },
  { to: '/reflect', label: 'Reflect', icon: ReflectIcon },
];

const bottomItems = [
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="hidden md:flex flex-col h-screen bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] flex-shrink-0 overflow-hidden"
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 h-16 flex-shrink-0">
        <CompassIcon size={28} className="text-[var(--accent-primary)] flex-shrink-0" />
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="font-[var(--font-display)] text-xl font-semibold tracking-tight whitespace-nowrap overflow-hidden"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Bearing
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] transition-colors duration-150 group
              ${isActive
                ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`
            }
          >
            <Icon size={20} className="flex-shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="text-sm font-medium whitespace-nowrap overflow-hidden"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="px-3 py-4 flex flex-col gap-1 border-t border-[var(--border-subtle)]">
        {bottomItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] transition-colors duration-150
              ${isActive
                ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`
            }
          >
            <Icon size={20} className="flex-shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="text-sm font-medium whitespace-nowrap overflow-hidden"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors duration-150"
        >
          {collapsed ? (
            <ChevronRightIcon size={20} className="flex-shrink-0" />
          ) : (
            <>
              <ChevronLeftIcon size={20} className="flex-shrink-0" />
              <span className="text-sm font-medium">Collapse</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
