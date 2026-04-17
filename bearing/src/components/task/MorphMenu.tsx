import { useState } from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { useTaskStore } from '../../stores/taskStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { FolderIcon, ChevronRightIcon } from '../icons';
import type { Task, Project } from '../../types';

interface MorphMenuProps {
  task: Task;
  onClose: () => void;
  onMorphed?: () => void;
}

export function MorphMenu({ task, onClose, onMorphed }: MorphMenuProps) {
  const addProject = useProjectStore((s) => s.addProject);
  const addMilestone = useProjectStore((s) => s.addMilestone);
  const removeTask = useTaskStore((s) => s.removeTask);
  const addTask = useTaskStore((s) => s.addTask);

  const [showPromoteToProject, setShowPromoteToProject] = useState(false);
  const [projectDeadline, setProjectDeadline] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [projectDescription, setProjectDescription] = useState('');
  const [subtasks, setSubtasks] = useState<string[]>(['', '', '']);

  const handlePromoteToProject = () => {
    // Create a new project from the task
    const project = addProject({
      title: task.title,
      description: projectDescription || undefined,
      domainId: task.domainId,
      status: 'not-started',
      deadline: projectDeadline,
      milestones: [],
      level: 'project',
    });

    // Add initial milestone
    addMilestone(project.id, 'First milestone', projectDeadline);

    // Create subtasks from the filled-in subtask inputs
    const validSubtasks = subtasks.filter((s) => s.trim());
    validSubtasks.forEach((title) => {
      addTask({
        title: title.trim(),
        domainId: task.domainId,
        projectId: project.id,
        status: 'todo',
        quadrant: task.quadrant,
        level: 'task',
      });
    });

    // Remove the original task
    removeTask(task.id);

    onMorphed?.();
    onClose();
  };

  const updateSubtask = (index: number, value: string) => {
    const updated = [...subtasks];
    updated[index] = value;
    // Auto-add a new empty slot if user fills the last one
    if (index === updated.length - 1 && value.trim()) {
      updated.push('');
    }
    setSubtasks(updated);
  };

  return (
    <>
      {/* Quick action menu */}
      {!showPromoteToProject && (
        <div className="space-y-1">
          <p className="text-xs text-[var(--text-tertiary)] mb-2 px-1">
            This seems bigger than a single task.
          </p>
          <button
            onClick={() => setShowPromoteToProject(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-left hover:bg-[var(--bg-hover)] transition-colors"
          >
            <FolderIcon size={16} className="text-[var(--accent-primary)]" />
            <div className="flex-1">
              <span className="text-sm font-medium block">Promote to Project</span>
              <span className="text-xs text-[var(--text-tertiary)]">Break this down into subtasks and milestones</span>
            </div>
            <ChevronRightIcon size={14} className="text-[var(--text-tertiary)]" />
          </button>
        </div>
      )}

      {/* Promote to project form */}
      {showPromoteToProject && (
        <div className="space-y-4">
          <div>
            <p className="text-sm text-[var(--text-secondary)] mb-1">
              Promoting "<strong>{task.title}</strong>" to a project.
            </p>
          </div>

          <Input
            label="Description (optional)"
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            placeholder="What is this project about?"
          />

          <Input
            label="Deadline"
            type="date"
            value={projectDeadline}
            onChange={(e) => setProjectDeadline(e.target.value)}
          />

          <div>
            <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">
              Break it down — what are the subtasks?
            </label>
            <div className="space-y-2">
              {subtasks.map((s, i) => (
                <input
                  key={i}
                  value={s}
                  onChange={(e) => updateSubtask(i, e.target.value)}
                  placeholder={i === 0 ? 'First step...' : i === 1 ? 'Then...' : 'And then...'}
                  className="w-full px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)]"
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowPromoteToProject(false)}>
              Back
            </Button>
            <Button onClick={handlePromoteToProject} fullWidth>
              Create Project
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

// Collapse project back to task
interface CollapseMenuProps {
  project: Project;
  onClose: () => void;
  onCollapsed?: () => void;
}

export function CollapseProjectMenu({ project, onClose, onCollapsed }: CollapseMenuProps) {
  const removeProject = useProjectStore((s) => s.removeProject);
  const tasks = useTaskStore((s) => s.tasks);
  const removeTask = useTaskStore((s) => s.removeTask);
  const addTask = useTaskStore((s) => s.addTask);

  const handleCollapse = () => {
    const projectTasks = tasks.filter((t) => t.projectId === project.id);

    // Create a single task from the project
    addTask({
      title: project.title,
      description: project.description,
      domainId: project.domainId,
      status: 'todo',
      level: 'task',
    });

    // Remove all project tasks
    projectTasks.forEach((t) => removeTask(t.id));

    // Remove the project
    removeProject(project.id);

    onCollapsed?.();
    onClose();
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--text-secondary)]">
        Collapse "<strong>{project.title}</strong>" back into a single task?
        All subtasks and milestones will be removed.
      </p>
      <div className="flex gap-3">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="secondary" onClick={handleCollapse} fullWidth>
          Collapse to Task
        </Button>
      </div>
    </div>
  );
}
