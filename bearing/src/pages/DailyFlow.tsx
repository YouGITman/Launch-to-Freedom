import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { AISuggestionCard } from '../components/ai/AISuggestionCard';
import { useTaskStore } from '../stores/taskStore';
import { useDomainStore } from '../stores/domainStore';
import {
  PlusIcon,
  CheckIcon,
  StarIcon,
  LightningIcon,
  ChevronDownIcon,
} from '../components/icons';
import type { CompassQuadrant } from '../types';

const QUADRANT_CONFIG: Record<
  CompassQuadrant,
  { label: string; sub: string; colour: string; icon: typeof StarIcon }
> = {
  'north-star': { label: 'North Star', sub: 'High Impact · Deep Work', colour: 'var(--accent-primary)', icon: StarIcon },
  momentum: { label: 'Momentum', sub: 'High Impact · Quick Win', colour: 'var(--color-success)', icon: LightningIcon },
  maintenance: { label: 'Maintenance', sub: 'Low Impact · Quick Win', colour: 'var(--text-tertiary)', icon: LightningIcon },
  reconsider: { label: 'Reconsider', sub: 'Low Impact · Deep Work', colour: 'var(--color-warning)', icon: StarIcon },
};

const QUADRANT_ORDER: CompassQuadrant[] = ['north-star', 'momentum', 'maintenance', 'reconsider'];

export function DailyFlow() {
  const today = format(new Date(), 'EEEE, d MMMM yyyy');
  const todayStr = new Date().toISOString().split('T')[0];

  const tasks = useTaskStore((s) => s.tasks);
  const addTask = useTaskStore((s) => s.addTask);
  const completeTask = useTaskStore((s) => s.completeTask);
  const uncompleteTask = useTaskStore((s) => s.uncompleteTask);
  const removeTask = useTaskStore((s) => s.removeTask);
  const domains = useDomainStore((s) => s.domains);

  // Tasks for today: those with today's due date OR those with a quadrant that aren't done
  const todayTasks = tasks.filter(
    (t) =>
      t.status !== 'done' &&
      (t.dueDate === todayStr || t.quadrant)
  );

  const completedToday = tasks.filter(
    (t) => t.status === 'done' && t.completedAt?.startsWith(todayStr)
  );

  const [showCompleted, setShowCompleted] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [showMatrix, setShowMatrix] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [newQuadrant, setNewQuadrant] = useState<CompassQuadrant>('momentum');
  const [newDomainId, setNewDomainId] = useState(domains[0]?.id || '');

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addTask({
      title: newTitle.trim(),
      domainId: newDomainId,
      status: 'todo',
      quadrant: newQuadrant,
      dueDate: todayStr,
      level: 'task',
    });
    setNewTitle('');
    setShowAdd(false);
  };

  const tasksByQuadrant = (q: CompassQuadrant) =>
    todayTasks.filter((t) => t.quadrant === q);

  const showOverwhelmWarning = todayTasks.length > 7;

  return (
    <PageWrapper title="Today" subtitle={today}>
      <div className="space-y-6">
        {/* Overwhelm warning */}
        {showOverwhelmWarning && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card padding="md" accentColour="var(--color-warning)">
              <p className="text-sm text-[var(--text-secondary)]">
                <strong className="text-[var(--color-warning)]">That's a lot for one day.</strong>{' '}
                You have {todayTasks.length} tasks. Consider deferring some to stay focused on what matters most.
              </p>
            </Card>
          </motion.div>
        )}

        {/* AI Focus Suggestion */}
        <AISuggestionCard type="daily" />

        {/* Compass Matrix */}
        <div>
          <button
            onClick={() => setShowMatrix(!showMatrix)}
            className="flex items-center gap-2 mb-3 text-sm font-medium text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
          >
            <span className="uppercase tracking-wider">The Compass Matrix</span>
            <motion.div animate={{ rotate: showMatrix ? 0 : -90 }}>
              <ChevronDownIcon size={14} />
            </motion.div>
          </button>

          <AnimatePresence>
            {showMatrix && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {/* Y-axis label */}
                  <div className="col-span-2 flex justify-between px-1 mb-1">
                    <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">
                      High Impact
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(['north-star', 'momentum', 'reconsider', 'maintenance'] as CompassQuadrant[]).map((q) => {
                    const config = QUADRANT_CONFIG[q];
                    const qTasks = tasksByQuadrant(q);
                    return (
                      <div
                        key={q}
                        className="p-3 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] min-h-[80px]"
                      >
                        <div className="flex items-center gap-1.5 mb-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: config.colour }} />
                          <span className="text-xs font-medium" style={{ color: config.colour }}>
                            {config.label}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {qTasks.map((task) => {
                            const domain = domains.find((d) => d.id === task.domainId);
                            return (
                              <div
                                key={task.id}
                                className="text-xs py-1 px-2 rounded bg-[var(--bg-elevated)] flex items-center gap-1.5 truncate"
                              >
                                {domain && (
                                  <div
                                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                    style={{ backgroundColor: `var(--domain-${domain.colourKey})` }}
                                  />
                                )}
                                <span className="truncate">{task.title}</span>
                              </div>
                            );
                          })}
                          {qTasks.length === 0 && (
                            <span className="text-[10px] text-[var(--text-tertiary)]">
                              {config.sub}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <div className="col-span-2 flex justify-between px-1 mt-1">
                    <span className="text-[10px] text-[var(--text-tertiary)]">Deep Work &larr;</span>
                    <span className="text-[10px] text-[var(--text-tertiary)]">&rarr; Quick Win</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Task list by quadrant priority */}
        <div className="space-y-4">
          {QUADRANT_ORDER.map((q) => {
            const qTasks = tasksByQuadrant(q);
            if (qTasks.length === 0) return null;
            const config = QUADRANT_CONFIG[q];

            return (
              <div key={q}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: config.colour }} />
                  <span className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                    {config.label}
                  </span>
                  <span className="text-xs text-[var(--text-tertiary)]">({qTasks.length})</span>
                </div>
                <AnimatePresence>
                  {qTasks.map((task) => {
                    const domain = domains.find((d) => d.id === task.domainId);
                    return (
                      <motion.div
                        key={task.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 60, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.25 }}
                        className="flex items-center gap-3 py-3 px-4 mb-1.5 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                      >
                        <button
                          onClick={() => completeTask(task.id)}
                          className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors"
                          style={{ borderColor: config.colour }}
                        />
                        {domain && (
                          <div
                            className="w-1 h-6 rounded-full flex-shrink-0"
                            style={{ backgroundColor: `var(--domain-${domain.colourKey})` }}
                          />
                        )}
                        <span className="flex-1 text-sm">{task.title}</span>
                        {task.dueDate === todayStr && (
                          <Badge variant="warning">Today</Badge>
                        )}
                        <button
                          onClick={() => removeTask(task.id)}
                          className="text-[var(--text-tertiary)] hover:text-[var(--color-danger)] text-sm transition-colors"
                        >
                          &times;
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            );
          })}

          {todayTasks.length === 0 && (
            <Card padding="lg" className="text-center">
              <p className="text-[var(--text-secondary)]">No tasks for today.</p>
              <p className="text-sm text-[var(--text-tertiary)] mt-1">
                Add a task or assign a quadrant to existing tasks.
              </p>
            </Card>
          )}
        </div>

        {/* Completed section */}
        {completedToday.length > 0 && (
          <div>
            <button
              onClick={() => setShowCompleted(!showCompleted)}
              className="flex items-center gap-2 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
            >
              <CheckIcon size={14} />
              <span>
                Completed today ({completedToday.length})
              </span>
              <motion.div animate={{ rotate: showCompleted ? 0 : -90 }}>
                <ChevronDownIcon size={14} />
              </motion.div>
            </button>

            <AnimatePresence>
              {showCompleted && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mt-2 space-y-1"
                >
                  {completedToday.map((task) => (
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
                      <span className="flex-1 text-sm line-through text-[var(--text-tertiary)]">
                        {task.title}
                      </span>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Add task FAB area */}
        <div className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-20">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAdd(true)}
            className="w-14 h-14 rounded-full bg-[var(--accent-primary)] text-[var(--text-inverse)] shadow-[var(--shadow-lg)] flex items-center justify-center"
          >
            <PlusIcon size={24} />
          </motion.button>
        </div>
      </div>

      {/* Add task modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Task for Today">
        <div className="space-y-4">
          <Input
            label="What needs to be done?"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Draft project proposal"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />

          <div>
            <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">
              Domain
            </label>
            <div className="flex flex-wrap gap-2">
              {domains.filter((d) => !d.isVault).map((d) => (
                <button
                  key={d.id}
                  onClick={() => setNewDomainId(d.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    newDomainId === d.id
                      ? 'text-[var(--text-inverse)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                  style={newDomainId === d.id ? { backgroundColor: `var(--domain-${d.colourKey})` } : undefined}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">
              Priority quadrant
            </label>
            <div className="grid grid-cols-2 gap-2">
              {QUADRANT_ORDER.map((q) => {
                const config = QUADRANT_CONFIG[q];
                return (
                  <button
                    key={q}
                    onClick={() => setNewQuadrant(q)}
                    className={`p-3 rounded-[var(--radius-md)] border text-left transition-colors ${
                      newQuadrant === q
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-subtle)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <span className="text-sm font-medium block">{config.label}</span>
                    <span className="text-xs text-[var(--text-tertiary)]">{config.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={!newTitle.trim()} fullWidth>
              Add Task
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}
