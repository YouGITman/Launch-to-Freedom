import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { storageGet, storageSet } from '../hooks/useStorage';
import {
  LockIcon,
  PlusIcon,
  CheckIcon,
  TargetIcon,
  LightningIcon,
  XIcon,
} from '../components/icons';
import type { Goal, Task } from '../types';

function generateId() {
  return crypto.randomUUID();
}

async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(pin));
  const hashArray = Array.from(new Uint8Array(hash));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

interface VaultState {
  goals: Goal[];
  tasks: Task[];
  notes: string;
}

function loadVault(): VaultState {
  return storageGet<VaultState>('vault:data', { goals: [], tasks: [], notes: '' });
}

function saveVault(data: VaultState) {
  storageSet('vault:data', data);
}

export function Vault() {
  const storedPinHash = storageGet<string | null>('vault:pin', null);
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [settingPin, setSettingPin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const [vaultData, setVaultData] = useState<VaultState>({ goals: [], tasks: [], notes: '' });

  // Goal/task creation
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [taskTitle, setTaskTitle] = useState('');

  const handleSetPin = useCallback(async () => {
    if (newPin.length < 4) return;
    if (newPin !== confirmPin) {
      setError('PINs don\'t match');
      return;
    }
    const hashed = await hashPin(newPin);
    storageSet('vault:pin', hashed);
    setSettingPin(false);
    setNewPin('');
    setConfirmPin('');
    setError('');
  }, [newPin, confirmPin]);

  const updateVault = useCallback((updater: (prev: VaultState) => VaultState) => {
    setVaultData((prev) => {
      const next = updater(prev);
      saveVault(next);
      return next;
    });
  }, []);

  const addGoal = () => {
    if (!goalTitle.trim()) return;
    const goal: Goal = {
      id: generateId(),
      title: goalTitle.trim(),
      domainId: 'vault',
      deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      milestones: [],
      description: '',
      progress: 0,
      createdAt: new Date().toISOString(),
    };
    updateVault((prev) => ({ ...prev, goals: [...prev.goals, goal] }));
    setGoalTitle('');
    setShowGoalModal(false);
  };

  const removeGoal = (id: string) => {
    updateVault((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }));
  };

  const addTask = () => {
    if (!taskTitle.trim()) return;
    const task: Task = {
      id: generateId(),
      title: taskTitle.trim(),
      domainId: 'vault',
      status: 'todo',
      level: 'task',
      order: vaultData.tasks.length,
      createdAt: new Date().toISOString(),
    };
    updateVault((prev) => ({ ...prev, tasks: [...prev.tasks, task] }));
    setTaskTitle('');
    setShowTaskModal(false);
  };

  const completeTask = (id: string) => {
    updateVault((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, status: 'done' as const, completedAt: new Date().toISOString() } : t
      ),
    }));
  };

  const uncompleteTask = (id: string) => {
    updateVault((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, status: 'todo' as const, completedAt: undefined } : t
      ),
    }));
  };

  const removeTask = (id: string) => {
    updateVault((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  };

  const updateNotes = (notes: string) => {
    updateVault((prev) => ({ ...prev, notes }));
  };

  // PIN Entry Screen
  if (!unlocked) {
    // No PIN set — show setup option
    if (!storedPinHash && !settingPin) {
      return (
        <PageWrapper>
          <div className="max-w-md mx-auto text-center space-y-8 pt-16">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 15 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[var(--bg-elevated)]"
            >
              <LockIcon size={36} className="text-[var(--text-tertiary)]" />
            </motion.div>
            <div>
              <h2
                className="text-2xl font-semibold"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                The Vault
              </h2>
              <p className="mt-2 text-[var(--text-secondary)]">
                A private space for goals and tasks that are just for you.
              </p>
            </div>
            <div className="space-y-3">
              <Button onClick={() => setSettingPin(true)} fullWidth>
                Set a PIN to get started
              </Button>
              <Button
                variant="ghost"
                onClick={() => { setUnlocked(true); setVaultData(loadVault()); }}
                fullWidth
              >
                Use without a PIN
              </Button>
            </div>
          </div>
        </PageWrapper>
      );
    }

    // Setting a new PIN
    if (settingPin) {
      return (
        <PageWrapper>
          <div className="max-w-sm mx-auto text-center space-y-6 pt-16">
            <LockIcon size={32} className="mx-auto text-[var(--accent-primary)]" />
            <h2
              className="text-xl font-semibold"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Set Your Vault PIN
            </h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-[var(--text-secondary)] block mb-2">Enter 4-digit PIN</label>
                <div className="flex justify-center gap-3">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`w-12 h-12 rounded-[var(--radius-md)] border-2 flex items-center justify-center text-xl font-mono ${
                        newPin.length > i
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-muted)]'
                          : 'border-[var(--border-default)]'
                      }`}
                    >
                      {newPin[i] ? <span className="text-[var(--accent-primary)]">&bull;</span> : null}
                    </div>
                  ))}
                </div>
              </div>

              {newPin.length === 4 && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
                  <label className="text-sm text-[var(--text-secondary)] block mb-2">Confirm PIN</label>
                  <div className="flex justify-center gap-3">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`w-12 h-12 rounded-[var(--radius-md)] border-2 flex items-center justify-center text-xl font-mono ${
                          confirmPin.length > i
                            ? 'border-[var(--color-success)] bg-[var(--color-success)]/10'
                            : 'border-[var(--border-default)]'
                        }`}
                      >
                        {confirmPin[i] ? <span className="text-[var(--color-success)]">&bull;</span> : null}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Numeric keypad */}
              <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto mt-4">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((key) => (
                  <button
                    key={key || 'blank'}
                    disabled={!key}
                    onClick={() => {
                      if (newPin.length < 4) {
                        if (key === 'del') setNewPin(newPin.slice(0, -1));
                        else setNewPin(newPin + key);
                      } else {
                        if (key === 'del') setConfirmPin(confirmPin.slice(0, -1));
                        else if (confirmPin.length < 4) setConfirmPin(confirmPin + key);
                      }
                    }}
                    className={`h-12 rounded-[var(--radius-md)] text-lg font-medium transition-colors ${
                      key
                        ? 'bg-[var(--bg-elevated)] hover:bg-[var(--bg-surface)] active:bg-[var(--accent-primary-muted)]'
                        : ''
                    }`}
                  >
                    {key === 'del' ? '←' : key}
                  </button>
                ))}
              </div>

              {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}

              <div className="flex gap-3 pt-2">
                <Button variant="ghost" onClick={() => { setSettingPin(false); setNewPin(''); setConfirmPin(''); setError(''); }}>
                  Cancel
                </Button>
                <Button onClick={handleSetPin} disabled={newPin.length < 4 || confirmPin.length < 4} fullWidth>
                  Set PIN
                </Button>
              </div>
            </div>
          </div>
        </PageWrapper>
      );
    }

    // Unlock screen
    return (
      <PageWrapper>
        <div className="max-w-sm mx-auto text-center space-y-6 pt-16">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 15 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[var(--bg-elevated)]"
          >
            <LockIcon size={36} className="text-[var(--accent-primary)]" />
          </motion.div>

          <h2
            className="text-xl font-semibold"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Enter Your PIN
          </h2>

          <div className="flex justify-center gap-3">
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                animate={error ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                transition={{ duration: 0.3 }}
                className={`w-14 h-14 rounded-[var(--radius-md)] border-2 flex items-center justify-center text-2xl font-mono ${
                  pin.length > i
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-muted)]'
                    : 'border-[var(--border-default)]'
                }`}
              >
                {pin[i] ? <span className="text-[var(--accent-primary)]">&bull;</span> : null}
              </motion.div>
            ))}
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-[var(--color-danger)]"
            >
              {error}
            </motion.p>
          )}

          {/* Numeric keypad */}
          <div className="grid grid-cols-3 gap-2 max-w-[280px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((key) => (
              <button
                key={key || 'blank'}
                disabled={!key}
                onClick={() => {
                  setError('');
                  if (key === 'del') {
                    setPin(pin.slice(0, -1));
                  } else if (pin.length < 4) {
                    const next = pin + key;
                    setPin(next);
                    if (next.length === 4) {
                      // Auto-submit after 4 digits
                      setTimeout(() => {
                        hashPin(next).then((hashed) => {
                          if (hashed === storedPinHash) {
                            setUnlocked(true);
                            setVaultData(loadVault());
                          } else {
                            setError('Incorrect PIN');
                            setPin('');
                          }
                        });
                      }, 150);
                    }
                  }
                }}
                className={`h-14 rounded-[var(--radius-md)] text-xl font-medium transition-colors ${
                  key
                    ? 'bg-[var(--bg-elevated)] hover:bg-[var(--bg-surface)] active:bg-[var(--accent-primary-muted)]'
                    : ''
                }`}
              >
                {key === 'del' ? '←' : key}
              </button>
            ))}
          </div>
        </div>
      </PageWrapper>
    );
  }

  // Unlocked Vault content
  const activeTasks = vaultData.tasks.filter((t) => t.status !== 'done');
  const completedTasks = vaultData.tasks.filter((t) => t.status === 'done');

  return (
    <PageWrapper title="The Vault" subtitle="Your private space.">
      <div className="space-y-6 max-w-2xl mx-auto">
        {/* Lock button */}
        <div className="flex justify-end">
          <Button
            size="sm"
            variant="ghost"
            icon={<LockIcon size={14} />}
            onClick={() => { setUnlocked(false); setPin(''); }}
          >
            Lock
          </Button>
        </div>

        {/* Private Goals */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TargetIcon size={18} className="text-[var(--text-tertiary)]" />
              <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                Private Goals
              </h3>
            </div>
            <Button size="sm" variant="ghost" icon={<PlusIcon size={14} />} onClick={() => setShowGoalModal(true)}>
              Add
            </Button>
          </div>

          {vaultData.goals.length === 0 ? (
            <Card padding="md" className="text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                No private goals yet. These stay hidden behind your PIN.
              </p>
            </Card>
          ) : (
            <div className="space-y-2">
              {vaultData.goals.map((goal) => (
                <Card key={goal.id} padding="md" accentColour="var(--accent-primary)">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h4 className="font-medium">{goal.title}</h4>
                      {goal.deadline && (
                        <span className="text-xs text-[var(--text-tertiary)] font-mono mt-1 block">
                          Due {goal.deadline}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => removeGoal(goal.id)}
                      className="text-[var(--text-tertiary)] hover:text-[var(--color-danger)] transition-colors"
                    >
                      <XIcon size={14} />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Private Tasks */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <LightningIcon size={18} className="text-[var(--text-tertiary)]" />
              <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                Private Tasks
              </h3>
            </div>
            <Button size="sm" variant="ghost" icon={<PlusIcon size={14} />} onClick={() => setShowTaskModal(true)}>
              Add
            </Button>
          </div>

          {activeTasks.length === 0 ? (
            <Card padding="md" className="text-center">
              <p className="text-sm text-[var(--text-secondary)]">No private tasks.</p>
            </Card>
          ) : (
            <div className="space-y-1.5">
              <AnimatePresence>
                {activeTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    className="flex items-center gap-3 py-3 px-4 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                  >
                    <button
                      onClick={() => completeTask(task.id)}
                      className="w-5 h-5 rounded-full border-2 border-[var(--border-strong)] flex items-center justify-center flex-shrink-0 hover:border-[var(--accent-primary)] transition-colors"
                    />
                    <span className="flex-1 text-sm">{task.title}</span>
                    <button
                      onClick={() => removeTask(task.id)}
                      className="text-[var(--text-tertiary)] hover:text-[var(--color-danger)] transition-colors"
                    >
                      <XIcon size={12} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {completedTasks.length > 0 && (
            <div className="mt-3 space-y-1.5">
              <p className="text-xs text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
                Completed ({completedTasks.length})
              </p>
              {completedTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 py-2 px-4 rounded-[var(--radius-md)] opacity-50"
                >
                  <button
                    onClick={() => uncompleteTask(task.id)}
                    className="w-5 h-5 rounded-full bg-[var(--color-success)] flex items-center justify-center flex-shrink-0"
                  >
                    <CheckIcon size={12} className="text-white" />
                  </button>
                  <span className="flex-1 text-sm line-through text-[var(--text-tertiary)]">{task.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Private Notes */}
        <div>
          <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-3">
            Private Notes
          </h3>
          <textarea
            value={vaultData.notes}
            onChange={(e) => updateNotes(e.target.value)}
            placeholder="Write anything here — it's encrypted behind your PIN..."
            rows={6}
            className="w-full px-4 py-3 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)] resize-none leading-relaxed"
          />
        </div>
      </div>

      {/* Add Goal Modal */}
      <Modal open={showGoalModal} onClose={() => setShowGoalModal(false)} title="Add Private Goal">
        <div className="space-y-4">
          <Input
            label="What's the goal?"
            value={goalTitle}
            onChange={(e) => setGoalTitle(e.target.value)}
            placeholder="e.g. Save £10k by December"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && addGoal()}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowGoalModal(false)}>Cancel</Button>
            <Button onClick={addGoal} disabled={!goalTitle.trim()} fullWidth>Add Goal</Button>
          </div>
        </div>
      </Modal>

      {/* Add Task Modal */}
      <Modal open={showTaskModal} onClose={() => setShowTaskModal(false)} title="Add Private Task">
        <div className="space-y-4">
          <Input
            label="What needs doing?"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="e.g. Research investment options"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowTaskModal(false)}>Cancel</Button>
            <Button onClick={addTask} disabled={!taskTitle.trim()} fullWidth>Add Task</Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}
