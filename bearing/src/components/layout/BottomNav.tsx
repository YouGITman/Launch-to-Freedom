import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CompassIcon,
  LightningIcon,
  CaptureIcon,
  LayersIcon,
  MoreIcon,
  FolderIcon,
  LockIcon,
  ReflectIcon,
  SettingsIcon,
  XIcon,
} from '../icons';

const mainItems = [
  { to: '/', label: 'Compass', icon: CompassIcon },
  { to: '/today', label: 'Today', icon: LightningIcon },
  { to: '/capture', label: 'Capture', icon: CaptureIcon, isCenter: true },
  { to: '/domains', label: 'Domains', icon: LayersIcon },
];

const moreItems = [
  { to: '/projects', label: 'Projects', icon: FolderIcon },
  { to: '/vault', label: 'Vault', icon: LockIcon },
  { to: '/reflect', label: 'Reflect', icon: ReflectIcon },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

export function BottomNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      {/* More drawer */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 md:hidden"
              onClick={() => setMoreOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-[var(--bg-surface)] rounded-t-[var(--radius-xl)] border-t border-[var(--border-subtle)] p-4 pb-24 md:hidden"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                  More
                </h3>
                <button
                  onClick={() => setMoreOpen(false)}
                  className="p-2 rounded-[var(--radius-sm)] text-[var(--text-tertiary)] hover:bg-[var(--bg-hover)]"
                >
                  <XIcon size={20} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {moreItems.map(({ to, label, icon: Icon }) => (
                  <button
                    key={to}
                    onClick={() => {
                      setMoreOpen(false);
                      navigate(to);
                    }}
                    className="flex items-center gap-3 p-4 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Icon size={20} />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] safe-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {mainItems.map(({ to, label, icon: Icon, isCenter }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1.5 rounded-[var(--radius-md)] transition-colors
                ${isCenter ? '' : ''}
                ${isActive
                  ? 'text-[var(--accent-primary)]'
                  : 'text-[var(--text-tertiary)]'
                }`
              }
            >
              {isCenter ? (
                <div className="w-12 h-12 -mt-4 rounded-full bg-[var(--accent-primary)] flex items-center justify-center shadow-[var(--shadow-md)]">
                  <Icon size={22} className="text-[var(--text-inverse)]" />
                </div>
              ) : (
                <Icon size={22} />
              )}
              <span className={`text-[10px] font-medium ${isCenter ? 'mt-0.5' : ''}`}>
                {label}
              </span>
            </NavLink>
          ))}
          <button
            onClick={() => setMoreOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1.5 text-[var(--text-tertiary)]"
          >
            <MoreIcon size={22} />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
