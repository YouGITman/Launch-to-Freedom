import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { MorphMenu } from '../components/task/MorphMenu';
import { GuidedCreation } from '../components/ai/GuidedCreation';
import { useDomainStore } from '../stores/domainStore';
import { useGoalStore } from '../stores/goalStore';
import { useTaskStore } from '../stores/taskStore';
import { useProjectStore } from '../stores/projectStore';
import {
  ChevronLeftIcon,
  PlusIcon,
  CheckIcon,
  TargetIcon,
  FolderIcon,
  LightningIcon,
  LayersIcon,
  CompassIcon,
} from '../components/icons';
import type { CompassQuadrant, Task } from '../types';

export function DomainDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const domains = useDomainStore((s) => s.domains);
  const domain = domains.find((d) => d.id === id);

  const goals = useGoalStore((s) => s.goals).filter((g) => g.domainId === id);
  const addGoal = useGoalStore((s) => s.addGoal);
  const removeGoal = useGoalStore((s) => s.removeGoal);

  const tasks = useTaskStore((s) => s.tasks).filter((t) => t.domainId === id);
  const addTask = useTaskStore((s) => s.addTask);
  const completeTask = useTaskStore((s) => s.completeTask);
  const uncompleteTask = useTaskStore((s) => s.uncompleteTask);
  const removeTask = useTaskStore((s) => s.removeTask);

  const projects = useProjectStore((s) => s.projects).filter((p) => p.domainId === id);

  const addProject = useProjectStore((s) => s.addProject);
  const addMilestone = useProjectStore((s) => s.addMilestone);

  const [morphTask, setMorphTask] = useState<Task | null>(null);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showGuidedGoal, setShowGuidedGoal] = useState(false);
  const [showGuidedProject, setShowGuidedProject] = useState(false);
  const [guidedTitle, setGuidedTitle] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskQuadrant, setTaskQuadrant] = useState<CompassQuadrant>('momentum');
  const [taskDueDate, setTaskDueDate] = useState('');

  if (!domain) {
    return (
      <PageWrapper>
        <p className="text-[var(--text-secondary)]">Domain not found.</p>
        <Button variant="ghost" onClick={() => navigate('/domains')} className="mt-4">
          Back to Domains
        </Button>
      </PageWrapper>
    );
  }

  const colourVar = `var(--domain-${domain.colourKey})`;
  const activeTasks = tasks.filter((t) => t.status !== 'done');
  const completedTasks = tasks.filter((t) => t.status === 'done');

  const handleAddGoal = () => {
    if (!goalTitle.trim()) return;
    addGoal({
      title: goalTitle.trim(),
      domainId: domain.id,
      deadline: goalDeadline || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      milestones: [],
      description: '',
    });
    setGoalTitle('');
    setGoalDeadline('');
    setShowGoalModal(false);
  };

  const handleAddTask = () => {
    if (!taskTitle.trim()) return;
    addTask({
      title: taskTitle.trim(),
      domainId: domain.id,
      status: 'todo',
      quadrant: taskQuadrant,
      dueDate: taskDueDate || undefined,
      level: 'task',
    });
    setTaskTitle('');
    setTaskDueDate('');
    setShowTaskModal(false);
  };

  const quadrantOptions: { value: CompassQuadrant; label: string; desc: string }[] = [
    { value: 'north-star', label: 'North Star', desc: 'High Impact · Deep Work' },
    { value: 'momentum', label: 'Momentum', desc: 'High Impact · Quick Win' },
    { value: 'maintenance', label: 'Maintenance', desc: 'Low Impact · Quick Win' },
    { value: 'reconsider', label: 'Reconsider', desc: 'Low Impact · Deep Work' },
  ];

  return (
    <PageWrapper>
      <div className="space-y-6">
        <button
          onClick={() => navigate('/domains')}
          className="flex items-center gap-1 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
        >
          <ChevronLeftIcon size={16} />
          Back to Domains
        </button>

        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-3 h-12 rounded-full" style={{ backgroundColor: colourVar }} />
          <div className="flex-1">
            <h1
              className="text-3xl font-semibold"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {domain.name}
            </h1>
            <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
              {goals.length} goal{goals.length !== 1 ? 's' : ''} · {activeTasks.length} active task{activeTasks.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Goals section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TargetIcon size={18} className="text-[var(--text-tertiary)]" />
              <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                Goals
              </h3>
            </div>
            <div className="flex items-center gap-1">
              <Button size="sm" variant="ghost" icon={<CompassIcon size={14} />} onClick={() => { setGuidedTitle(''); setShowGuidedGoal(true); }}>
                Guided
              </Button>
              <Button size="sm" variant="ghost" icon={<PlusIcon size={14} />} onClick={() => setShowGoalModal(true)}>
                Add Goal
              </Button>
            </div>
          </div>

          {goals.length === 0 ? (
            <Card padding="md" className="text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                No goals yet. Set your first goal for this domain.
              </p>
            </Card>
          ) : (
            <div className="space-y-2">
              {goals.map((goal) => {
                const daysLeft = goal.deadline
                  ? Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                  : null;
                return (
                  <Card key={goal.id} padding="md" accentColour={colourVar}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h4 className="font-medium">{goal.title}</h4>
                        <div className="flex items-center gap-3 mt-1.5">
                          {goal.deadline && (
                            <span className="text-xs text-[var(--text-tertiary)]" style={{ fontFamily: 'var(--font-mono)' }}>
                              {daysLeft !== null && daysLeft >= 0
                                ? `${daysLeft} day${daysLeft !== 1 ? 's' : ''} left`
                                : 'Overdue'}
                            </span>
                          )}
                          <Badge variant={daysLeft !== null && daysLeft < 7 ? 'warning' : 'default'}>
                            {goal.deadline}
                          </Badge>
                        </div>
                      </div>
                      <button
                        onClick={() => removeGoal(goal.id)}
                        className="text-xs text-[var(--text-tertiary)] hover:text-[var(--color-danger)] transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Active tasks section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <LightningIcon size={18} className="text-[var(--text-tertiary)]" />
              <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                Tasks
              </h3>
            </div>
            <Button size="sm" variant="ghost" icon={<PlusIcon size={14} />} onClick={() => setShowTaskModal(true)}>
              Add Task
            </Button>
          </div>

          {activeTasks.length === 0 ? (
            <Card padding="md" className="text-center">
              <p className="text-sm text-[var(--text-secondary)]">No active tasks.</p>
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
                    >
                    </button>
                    <span className="flex-1 text-sm">{task.title}</span>
                    {task.quadrant && (
                      <Badge variant={task.quadrant === 'north-star' ? 'accent' : task.quadrant === 'momentum' ? 'success' : 'default'}>
                        {task.quadrant === 'north-star' ? 'North Star' : task.quadrant === 'momentum' ? 'Momentum' : task.quadrant === 'maintenance' ? 'Maintenance' : 'Reconsider'}
                      </Badge>
                    )}
                    <button
                      onClick={() => setMorphTask(task)}
                      className="text-[var(--text-tertiary)] hover:text-[var(--accent-primary)] transition-colors"
                      title="Expand to project"
                    >
                      <LayersIcon size={14} />
                    </button>
                    <button
                      onClick={() => removeTask(task.id)}
                      className="text-xs text-[var(--text-tertiary)] hover:text-[var(--color-danger)] transition-colors"
                    >
                      &times;
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Completed tasks */}
        {completedTasks.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-3">
              Completed ({completedTasks.length})
            </h3>
            <div className="space-y-1.5">
              {completedTasks.slice(0, 10).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 py-2.5 px-4 rounded-[var(--radius-md)] bg-[var(--bg-surface)] opacity-60"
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
          </div>
        )}

        {/* Projects section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FolderIcon size={18} className="text-[var(--text-tertiary)]" />
              <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                Projects
              </h3>
            </div>
            <Button size="sm" variant="ghost" icon={<CompassIcon size={14} />} onClick={() => { setGuidedTitle(''); setShowGuidedProject(true); }}>
              Guided
            </Button>
          </div>
          {projects.length === 0 ? (
            <Card padding="md" className="text-center">
              <p className="text-sm text-[var(--text-secondary)]">No projects yet.</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {projects.map((project) => (
                <Card
                  key={project.id}
                  hoverable
                  padding="md"
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <h4 className="font-medium">{project.title}</h4>
                  <p className="text-xs text-[var(--text-tertiary)] mt-1">
                    {project.status} · Due {project.deadline}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Goal Modal */}
      <Modal open={showGoalModal} onClose={() => setShowGoalModal(false)} title="Add Goal">
        <div className="space-y-4">
          <Input
            label="What's the goal?"
            value={goalTitle}
            onChange={(e) => setGoalTitle(e.target.value)}
            placeholder="e.g. Build a 6-month emergency fund"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleAddGoal()}
          />
          <Input
            label="Deadline"
            type="date"
            value={goalDeadline}
            onChange={(e) => setGoalDeadline(e.target.value)}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowGoalModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddGoal} disabled={!goalTitle.trim()} fullWidth>
              Add Goal
            </Button>
          </div>
        </div>
      </Modal>

      {/* Add Task Modal */}
      <Modal open={showTaskModal} onClose={() => setShowTaskModal(false)} title="Add Task">
        <div className="space-y-4">
          <Input
            label="What needs to be done?"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="e.g. Draft project proposal"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
          />
          <div>
            <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">
              Priority quadrant
            </label>
            <div className="grid grid-cols-2 gap-2">
              {quadrantOptions.map(({ value, label, desc }) => (
                <button
                  key={value}
                  onClick={() => setTaskQuadrant(value)}
                  className={`p-3 rounded-[var(--radius-md)] border text-left transition-colors ${
                    taskQuadrant === value
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-subtle)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                  }`}
                >
                  <span className="text-sm font-medium block">{label}</span>
                  <span className="text-xs text-[var(--text-tertiary)]">{desc}</span>
                </button>
              ))}
            </div>
          </div>
          <Input
            label="Due date (optional)"
            type="date"
            value={taskDueDate}
            onChange={(e) => setTaskDueDate(e.target.value)}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowTaskModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddTask} disabled={!taskTitle.trim()} fullWidth>
              Add Task
            </Button>
          </div>
        </div>
      </Modal>

      {/* Morph Modal */}
      <Modal
        open={!!morphTask}
        onClose={() => setMorphTask(null)}
        title="Expand Task"
      >
        {morphTask && (
          <MorphMenu
            task={morphTask}
            onClose={() => setMorphTask(null)}
            onMorphed={() => navigate('/projects')}
          />
        )}
      </Modal>

      {/* Guided Goal Creation */}
      <Modal open={showGuidedGoal} onClose={() => setShowGuidedGoal(false)} title="Guided Goal Creation">
        {!guidedTitle ? (
          <div className="space-y-4">
            <Input
              label="What's the goal about?"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="e.g. Build a 6-month emergency fund"
              autoFocus
            />
            <div className="flex gap-3 pt-2">
              <Button variant="ghost" onClick={() => setShowGuidedGoal(false)}>Cancel</Button>
              <Button fullWidth disabled={!goalTitle.trim()} onClick={() => setGuidedTitle(goalTitle.trim())}>
                Start Guided Flow
              </Button>
            </div>
          </div>
        ) : (
          <GuidedCreation
            itemType="goal"
            title={guidedTitle}
            domain={domain}
            onCancel={() => { setShowGuidedGoal(false); setGuidedTitle(''); setGoalTitle(''); }}
            onComplete={(result) => {
              addGoal({
                title: guidedTitle,
                domainId: domain.id,
                deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                milestones: result.milestones.map((ms) => ({
                  id: crypto.randomUUID(),
                  title: ms.title,
                  targetDate: new Date(Date.now() + ms.daysFromNow * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                  completed: false,
                  tasks: [],
                })),
                description: result.description,
              });
              result.tasks.forEach((taskTitle) => {
                addTask({
                  title: taskTitle,
                  domainId: domain.id,
                  status: 'todo',
                  quadrant: 'momentum',
                  level: 'task',
                });
              });
              setShowGuidedGoal(false);
              setGuidedTitle('');
              setGoalTitle('');
            }}
          />
        )}
      </Modal>

      {/* Guided Project Creation */}
      <Modal open={showGuidedProject} onClose={() => setShowGuidedProject(false)} title="Guided Project Creation">
        {!guidedTitle ? (
          <div className="space-y-4">
            <Input
              label="What's the project about?"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="e.g. Redesign personal website"
              autoFocus
            />
            <div className="flex gap-3 pt-2">
              <Button variant="ghost" onClick={() => setShowGuidedProject(false)}>Cancel</Button>
              <Button fullWidth disabled={!goalTitle.trim()} onClick={() => setGuidedTitle(goalTitle.trim())}>
                Start Guided Flow
              </Button>
            </div>
          </div>
        ) : (
          <GuidedCreation
            itemType="project"
            title={guidedTitle}
            domain={domain}
            onCancel={() => { setShowGuidedProject(false); setGuidedTitle(''); setGoalTitle(''); }}
            onComplete={(result) => {
              const newProject = addProject({
                title: guidedTitle,
                domainId: domain.id,
                status: 'not-started',
                deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                description: result.description,
                milestones: [],
                level: 'project',
              });
              result.milestones.forEach((ms) => {
                const targetDate = new Date(Date.now() + ms.daysFromNow * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                addMilestone(newProject.id, ms.title, targetDate);
              });
              result.tasks.forEach((t) => {
                addTask({
                  title: t,
                  domainId: domain.id,
                  status: 'todo',
                  quadrant: 'momentum',
                  level: 'task',
                  projectId: newProject.id,
                });
              });
              setShowGuidedProject(false);
              setGuidedTitle('');
              setGoalTitle('');
            }}
          />
        )}
      </Modal>
    </PageWrapper>
  );
}
