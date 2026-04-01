import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format, differenceInDays } from 'date-fns';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { CollapseProjectMenu } from '../components/task/MorphMenu';
import { useProjectStore } from '../stores/projectStore';
import { useTaskStore } from '../stores/taskStore';
import { useDomainStore } from '../stores/domainStore';
import {
  ChevronLeftIcon,
  PlusIcon,
  CheckIcon,
  LightningIcon,
  FlagIcon,
  ClockIcon,
} from '../components/icons';
import type { ProjectStatus, CompassQuadrant } from '../types';

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: 'not-started', label: 'Not Started' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'complete', label: 'Complete' },
];

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const projects = useProjectStore((s) => s.projects);
  const updateProject = useProjectStore((s) => s.updateProject);
  const removeProject = useProjectStore((s) => s.removeProject);
  const addMilestone = useProjectStore((s) => s.addMilestone);
  const completeMilestone = useProjectStore((s) => s.completeMilestone);
  const removeMilestone = useProjectStore((s) => s.removeMilestone);

  const tasks = useTaskStore((s) => s.tasks);
  const addTask = useTaskStore((s) => s.addTask);
  const completeTask = useTaskStore((s) => s.completeTask);
  const uncompleteTask = useTaskStore((s) => s.uncompleteTask);
  const removeTask = useTaskStore((s) => s.removeTask);

  const domains = useDomainStore((s) => s.domains);

  const project = projects.find((p) => p.id === id);

  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDate, setMsDate] = useState('');
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskQuadrant, setTaskQuadrant] = useState<CompassQuadrant>('momentum');
  const [taskMilestoneId, setTaskMilestoneId] = useState<string>('');
  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCollapse, setShowCollapse] = useState(false);

  if (!project) {
    return (
      <PageWrapper>
        <p className="text-[var(--text-secondary)]">Project not found.</p>
        <Button variant="ghost" onClick={() => navigate('/projects')} className="mt-4">
          Back to Projects
        </Button>
      </PageWrapper>
    );
  }

  const domain = domains.find((d) => d.id === project.domainId);
  const colourVar = domain ? `var(--domain-${domain.colourKey})` : 'var(--accent-primary)';
  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const activeTasks = projectTasks.filter((t) => t.status !== 'done');
  const completedTasks = projectTasks.filter((t) => t.status === 'done');
  const daysLeft = differenceInDays(new Date(project.deadline), new Date());

  const handleAddMilestone = () => {
    if (!msTitle.trim()) return;
    addMilestone(project.id, msTitle.trim(), msDate || project.deadline);
    setMsTitle('');
    setMsDate('');
    setShowAddMilestone(false);
  };

  const handleAddTask = () => {
    if (!taskTitle.trim()) return;
    const task = addTask({
      title: taskTitle.trim(),
      domainId: project.domainId,
      projectId: project.id,
      status: 'todo',
      quadrant: taskQuadrant,
      level: 'task',
    });
    // Link to milestone if selected
    if (taskMilestoneId) {
      const store = useProjectStore.getState();
      store.linkTaskToMilestone(project.id, taskMilestoneId, task.id);
    }
    setTaskTitle('');
    setTaskMilestoneId('');
    setShowAddTask(false);
  };

  const handleSaveNotes = () => {
    updateProject(project.id, { notes });
    setEditingNotes(false);
  };

  const handleDelete = () => {
    // Remove all associated tasks
    projectTasks.forEach((t) => removeTask(t.id));
    removeProject(project.id);
    navigate('/projects');
  };

  // Timeline: milestones sorted by target date
  const sortedMilestones = [...project.milestones].sort(
    (a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime()
  );

  // Calculate timeline span
  // projectStart/projectEnd/totalDays available for future timeline visualisation

  return (
    <PageWrapper>
      <div className="space-y-6">
        <button
          onClick={() => navigate('/projects')}
          className="flex items-center gap-1 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
        >
          <ChevronLeftIcon size={16} />
          Back to Projects
        </button>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {domain && (
                <span
                  className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${colourVar} 15%, transparent)`,
                    color: colourVar,
                  }}
                >
                  {domain.name}
                </span>
              )}
              <Badge
                variant={
                  project.status === 'complete' ? 'success'
                  : project.status === 'blocked' ? 'danger'
                  : project.status === 'in-progress' ? 'info'
                  : 'default'
                }
              >
                {project.status}
              </Badge>
            </div>
            <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
              {project.title}
            </h1>
            {project.description && (
              <p className="mt-1 text-[var(--text-secondary)]">{project.description}</p>
            )}
          </div>

          {/* Deadline countdown */}
          <Card padding="sm" className="flex items-center gap-3 md:flex-shrink-0">
            <ClockIcon size={18} className={daysLeft < 7 ? 'text-[var(--color-warning)]' : 'text-[var(--text-tertiary)]'} />
            <div>
              <p className="text-lg font-semibold" style={{ fontFamily: 'var(--font-mono)' }}>
                {daysLeft >= 0 ? `${daysLeft} days` : 'Overdue'}
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                Due {format(new Date(project.deadline), 'd MMM yyyy')}
              </p>
            </div>
          </Card>
        </div>

        {/* Status + progress bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-1 p-1 bg-[var(--bg-surface)] rounded-[var(--radius-md)] border border-[var(--border-subtle)]">
            {STATUS_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => updateProject(project.id, { status: value })}
                className={`px-3 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium transition-colors ${
                  project.status === value
                    ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex-1 flex items-center gap-3">
            <div className="flex-1 h-2 bg-[var(--bg-surface)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: colourVar }}
                animate={{ width: `${project.progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className="text-sm font-medium text-[var(--text-tertiary)]" style={{ fontFamily: 'var(--font-mono)' }}>
              {project.progress}%
            </span>
          </div>
        </div>

        {/* Milestones timeline */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FlagIcon size={18} className="text-[var(--text-tertiary)]" />
              <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                Milestones
              </h3>
            </div>
            <Button size="sm" variant="ghost" icon={<PlusIcon size={14} />} onClick={() => setShowAddMilestone(true)}>
              Add
            </Button>
          </div>

          {sortedMilestones.length > 0 ? (
            <div className="relative">
              {/* Timeline bar */}
              <div className="absolute left-4 top-3 bottom-3 w-0.5 bg-[var(--border-default)]" />

              <div className="space-y-4">
                {sortedMilestones.map((ms) => {
                  const msTasks = ms.tasks.map((tid) => tasks.find((t) => t.id === tid)).filter(Boolean);

                  const msDaysLeft = differenceInDays(new Date(ms.targetDate), new Date());

                  return (
                    <div key={ms.id} className="relative pl-10">
                      {/* Diamond marker */}
                      <div
                        className={`absolute left-2 top-3 w-5 h-5 rotate-45 rounded-sm border-2 ${
                          ms.completed
                            ? 'bg-[var(--color-success)] border-[var(--color-success)]'
                            : 'bg-[var(--bg-primary)] border-[var(--border-strong)]'
                        }`}
                      >
                        {ms.completed && (
                          <CheckIcon size={10} className="text-white -rotate-45 absolute inset-0 m-auto" />
                        )}
                      </div>

                      <Card padding="sm">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <button
                              onClick={() => completeMilestone(project.id, ms.id)}
                              className={`font-medium text-sm text-left ${ms.completed ? 'line-through text-[var(--text-tertiary)]' : ''}`}
                            >
                              {ms.title}
                            </button>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-[var(--text-tertiary)]" style={{ fontFamily: 'var(--font-mono)' }}>
                                {format(new Date(ms.targetDate), 'd MMM')}
                              </span>
                              {!ms.completed && msDaysLeft < 7 && msDaysLeft >= 0 && (
                                <Badge variant="warning">{msDaysLeft}d left</Badge>
                              )}
                              {msTasks.length > 0 && (
                                <span className="text-xs text-[var(--text-tertiary)]">
                                  {msTasks.filter((t) => t!.status === 'done').length}/{msTasks.length} tasks
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => removeMilestone(project.id, ms.id)}
                            className="text-xs text-[var(--text-tertiary)] hover:text-[var(--color-danger)] transition-colors"
                          >
                            &times;
                          </button>
                        </div>

                        {/* Linked tasks */}
                        {msTasks.length > 0 && (
                          <div className="mt-2 space-y-1 pl-2 border-l-2 border-[var(--border-subtle)]">
                            {msTasks.map((task) => task && (
                              <div key={task.id} className="flex items-center gap-2 text-xs">
                                <button
                                  onClick={() => task.status === 'done' ? uncompleteTask(task.id) : completeTask(task.id)}
                                  className={`w-3.5 h-3.5 rounded-full border flex-shrink-0 flex items-center justify-center ${
                                    task.status === 'done'
                                      ? 'bg-[var(--color-success)] border-[var(--color-success)]'
                                      : 'border-[var(--border-strong)]'
                                  }`}
                                >
                                  {task.status === 'done' && <CheckIcon size={8} className="text-white" />}
                                </button>
                                <span className={task.status === 'done' ? 'line-through text-[var(--text-tertiary)]' : 'text-[var(--text-secondary)]'}>
                                  {task.title}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <Card padding="md" className="text-center">
              <p className="text-sm text-[var(--text-tertiary)]">
                No milestones yet. Break your project into phases.
              </p>
            </Card>
          )}
        </div>

        {/* Tasks section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <LightningIcon size={18} className="text-[var(--text-tertiary)]" />
              <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                Tasks
              </h3>
              <span className="text-xs text-[var(--text-tertiary)]">
                ({completedTasks.length}/{projectTasks.length})
              </span>
            </div>
            <Button size="sm" variant="ghost" icon={<PlusIcon size={14} />} onClick={() => setShowAddTask(true)}>
              Add
            </Button>
          </div>

          {activeTasks.length === 0 && completedTasks.length === 0 ? (
            <Card padding="md" className="text-center">
              <p className="text-sm text-[var(--text-tertiary)]">No tasks yet.</p>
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
                      className="w-5 h-5 rounded-full border-2 border-[var(--border-strong)] flex-shrink-0 hover:border-[var(--accent-primary)] transition-colors"
                    />
                    <span className="flex-1 text-sm">{task.title}</span>
                    {task.quadrant && (
                      <Badge variant={task.quadrant === 'north-star' ? 'accent' : task.quadrant === 'momentum' ? 'success' : 'default'}>
                        {task.quadrant === 'north-star' ? 'North Star' : task.quadrant.charAt(0).toUpperCase() + task.quadrant.slice(1)}
                      </Badge>
                    )}
                    <button
                      onClick={() => removeTask(task.id)}
                      className="text-[var(--text-tertiary)] hover:text-[var(--color-danger)] text-sm transition-colors"
                    >
                      &times;
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>

              {completedTasks.length > 0 && (
                <div className="pt-2 space-y-1">
                  {completedTasks.map((task) => (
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
          )}
        </div>

        {/* Notes section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
              Notes
            </h3>
            {!editingNotes && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setNotes(project.notes || '');
                  setEditingNotes(true);
                }}
              >
                Edit
              </Button>
            )}
          </div>

          {editingNotes ? (
            <div className="space-y-3">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={6}
                autoFocus
                className="w-full px-4 py-3 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)] resize-y"
                placeholder="Project notes, ideas, context..."
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSaveNotes}>
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditingNotes(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Card padding="md">
              {project.notes ? (
                <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">{project.notes}</p>
              ) : (
                <p className="text-sm text-[var(--text-tertiary)] italic">No notes yet.</p>
              )}
            </Card>
          )}
        </div>

        {/* Danger zone */}
        <div className="pt-4 border-t border-[var(--border-subtle)] flex gap-3">
          <Button variant="secondary" size="sm" onClick={() => setShowCollapse(true)}>
            Collapse to Task
          </Button>
          <Button variant="danger" size="sm" onClick={() => setShowDeleteConfirm(true)}>
            Delete Project
          </Button>
        </div>
      </div>

      {/* Add milestone modal */}
      <Modal open={showAddMilestone} onClose={() => setShowAddMilestone(false)} title="Add Milestone">
        <div className="space-y-4">
          <Input
            label="Milestone title"
            value={msTitle}
            onChange={(e) => setMsTitle(e.target.value)}
            placeholder="e.g. Phase 1 complete"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleAddMilestone()}
          />
          <Input
            label="Target date"
            type="date"
            value={msDate}
            onChange={(e) => setMsDate(e.target.value)}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowAddMilestone(false)}>Cancel</Button>
            <Button onClick={handleAddMilestone} disabled={!msTitle.trim()} fullWidth>Add Milestone</Button>
          </div>
        </div>
      </Modal>

      {/* Add task modal */}
      <Modal open={showAddTask} onClose={() => setShowAddTask(false)} title="Add Task">
        <div className="space-y-4">
          <Input
            label="Task title"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="e.g. Draft initial proposal"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
          />

          {project.milestones.length > 0 && (
            <div>
              <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">
                Link to milestone (optional)
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setTaskMilestoneId('')}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    !taskMilestoneId
                      ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-tertiary)]'
                  }`}
                >
                  None
                </button>
                {project.milestones.map((ms) => (
                  <button
                    key={ms.id}
                    onClick={() => setTaskMilestoneId(ms.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      taskMilestoneId === ms.id
                        ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-tertiary)]'
                    }`}
                  >
                    {ms.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">Priority</label>
            <div className="grid grid-cols-2 gap-2">
              {([
                { v: 'north-star' as CompassQuadrant, l: 'North Star', s: 'High Impact · Deep Work' },
                { v: 'momentum' as CompassQuadrant, l: 'Momentum', s: 'High Impact · Quick Win' },
                { v: 'maintenance' as CompassQuadrant, l: 'Maintenance', s: 'Low Impact · Quick Win' },
                { v: 'reconsider' as CompassQuadrant, l: 'Reconsider', s: 'Low Impact · Deep Work' },
              ]).map(({ v, l, s }) => (
                <button
                  key={v}
                  onClick={() => setTaskQuadrant(v)}
                  className={`p-3 rounded-[var(--radius-md)] border text-left transition-colors ${
                    taskQuadrant === v
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-subtle)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                  }`}
                >
                  <span className="text-sm font-medium block">{l}</span>
                  <span className="text-xs text-[var(--text-tertiary)]">{s}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowAddTask(false)}>Cancel</Button>
            <Button onClick={handleAddTask} disabled={!taskTitle.trim()} fullWidth>Add Task</Button>
          </div>
        </div>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Delete Project?">
        <div className="space-y-4">
          <p className="text-[var(--text-secondary)]">
            This will permanently delete "{project.title}" and all {projectTasks.length} associated tasks.
          </p>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} fullWidth>Delete</Button>
          </div>
        </div>
      </Modal>

      {/* Collapse to task */}
      <Modal open={showCollapse} onClose={() => setShowCollapse(false)} title="Collapse Project">
        <CollapseProjectMenu
          project={project}
          onClose={() => setShowCollapse(false)}
          onCollapsed={() => navigate('/domains')}
        />
      </Modal>
    </PageWrapper>
  );
}
