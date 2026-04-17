import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useProjectStore } from '../stores/projectStore';
import { useTaskStore } from '../stores/taskStore';
import { useDomainStore } from '../stores/domainStore';
import { PlusIcon, FolderIcon } from '../components/icons';
import type { ProjectStatus } from '../types';

type ViewMode = 'list' | 'board';

const STATUS_COLUMNS: { status: ProjectStatus; label: string; colour: string }[] = [
  { status: 'not-started', label: 'Not Started', colour: 'var(--text-tertiary)' },
  { status: 'in-progress', label: 'In Progress', colour: 'var(--color-info)' },
  { status: 'blocked', label: 'Blocked', colour: 'var(--color-danger)' },
  { status: 'complete', label: 'Complete', colour: 'var(--color-success)' },
];

export function Projects() {
  const navigate = useNavigate();
  const projects = useProjectStore((s) => s.projects);
  const addProject = useProjectStore((s) => s.addProject);
  const updateProject = useProjectStore((s) => s.updateProject);
  const tasks = useTaskStore((s) => s.tasks);
  const domains = useDomainStore((s) => s.domains);

  const [view, setView] = useState<ViewMode>('list');
  const [filterDomain, setFilterDomain] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDomain, setNewDomain] = useState(domains.filter((d) => !d.isVault)[0]?.id || '');
  const [newDeadline, setNewDeadline] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const filteredProjects = filterDomain
    ? projects.filter((p) => p.domainId === filterDomain)
    : projects;

  const handleAdd = () => {
    if (!newTitle.trim() || !newDomain) return;
    const project = addProject({
      title: newTitle.trim(),
      description: newDescription.trim() || undefined,
      domainId: newDomain,
      status: 'not-started',
      deadline: newDeadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      milestones: [],
      level: 'project',
    });
    setNewTitle('');
    setNewDescription('');
    setNewDeadline('');
    setShowAdd(false);
    navigate(`/projects/${project.id}`);
  };

  const getProjectTasks = (projectId: string) =>
    tasks.filter((t) => t.projectId === projectId);

  const getDomain = (domainId: string) =>
    domains.find((d) => d.id === domainId);

  return (
    <PageWrapper title="Projects" subtitle="Everything you're building across your life.">
      <div className="space-y-6">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          {/* View toggle */}
          <div className="flex gap-1 p-1 bg-[var(--bg-surface)] rounded-[var(--radius-md)] border border-[var(--border-subtle)]">
            {(['list', 'board'] as ViewMode[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-4 py-1.5 rounded-[var(--radius-sm)] text-sm font-medium transition-colors capitalize ${
                  view === v
                    ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <div className="flex gap-2 items-center flex-wrap">
            {/* Domain filter */}
            <div className="flex gap-1.5 flex-wrap">
              <button
                onClick={() => setFilterDomain(null)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  !filterDomain
                    ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-tertiary)]'
                }`}
              >
                All
              </button>
              {domains.filter((d) => !d.isVault).map((d) => (
                <button
                  key={d.id}
                  onClick={() => setFilterDomain(filterDomain === d.id ? null : d.id)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    filterDomain === d.id
                      ? 'text-[var(--text-inverse)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-tertiary)]'
                  }`}
                  style={filterDomain === d.id ? { backgroundColor: `var(--domain-${d.colourKey})` } : undefined}
                >
                  {d.name}
                </button>
              ))}
            </div>

            <Button size="sm" icon={<PlusIcon size={14} />} onClick={() => setShowAdd(true)}>
              New Project
            </Button>
          </div>
        </div>

        {/* List View */}
        {view === 'list' && (
          <div className="space-y-6">
            {filteredProjects.length === 0 ? (
              <Card padding="lg" className="text-center">
                <FolderIcon size={32} className="mx-auto mb-3 text-[var(--text-tertiary)]" />
                <p className="text-[var(--text-secondary)]">No projects yet.</p>
                <Button className="mt-4" icon={<PlusIcon size={16} />} onClick={() => setShowAdd(true)}>
                  New Project
                </Button>
              </Card>
            ) : (
              // Group by domain
              domains.filter((d) => !d.isVault).map((domain) => {
                const domainProjects = filteredProjects.filter((p) => p.domainId === domain.id);
                if (domainProjects.length === 0) return null;
                const colourVar = `var(--domain-${domain.colourKey})`;

                return (
                  <div key={domain.id}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colourVar }} />
                      <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                        {domain.name}
                      </h3>
                    </div>
                    <div className="space-y-2">
                      {domainProjects.map((project, i) => {
                        const pTasks = getProjectTasks(project.id);
                        const doneTasks = pTasks.filter((t) => t.status === 'done').length;
                        const daysLeft = Math.ceil(
                          (new Date(project.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                        );

                        return (
                          <motion.div
                            key={project.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.03 }}
                          >
                            <Card
                              hoverable
                              padding="md"
                              accentColour={colourVar}
                              onClick={() => navigate(`/projects/${project.id}`)}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-medium truncate">{project.title}</h4>
                                  {project.description && (
                                    <p className="text-sm text-[var(--text-tertiary)] mt-0.5 truncate">
                                      {project.description}
                                    </p>
                                  )}
                                  <div className="flex items-center gap-3 mt-2">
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
                                    <span className="text-xs text-[var(--text-tertiary)]" style={{ fontFamily: 'var(--font-mono)' }}>
                                      {pTasks.length > 0 ? `${doneTasks}/${pTasks.length} tasks` : 'No tasks'}
                                    </span>
                                    <span
                                      className={`text-xs ${daysLeft < 7 ? 'text-[var(--color-warning)]' : 'text-[var(--text-tertiary)]'}`}
                                      style={{ fontFamily: 'var(--font-mono)' }}
                                    >
                                      {daysLeft >= 0 ? `${daysLeft}d left` : 'Overdue'}
                                    </span>
                                  </div>
                                </div>
                                {/* Progress ring */}
                                <div className="flex-shrink-0">
                                  <svg width="40" height="40" viewBox="0 0 40 40">
                                    <circle cx="20" cy="20" r="16" fill="none" stroke="var(--bg-elevated)" strokeWidth="3" />
                                    <circle
                                      cx="20" cy="20" r="16"
                                      fill="none"
                                      stroke={colourVar}
                                      strokeWidth="3"
                                      strokeLinecap="round"
                                      strokeDasharray={`${2 * Math.PI * 16}`}
                                      strokeDashoffset={`${2 * Math.PI * 16 * (1 - project.progress / 100)}`}
                                      transform="rotate(-90 20 20)"
                                    />
                                    <text
                                      x="20" y="21"
                                      textAnchor="middle"
                                      dominantBaseline="middle"
                                      fill="var(--text-secondary)"
                                      fontSize="10"
                                      fontFamily="var(--font-mono)"
                                    >
                                      {project.progress}%
                                    </text>
                                  </svg>
                                </div>
                              </div>
                            </Card>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Board View */}
        {view === 'board' && (
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0">
            {STATUS_COLUMNS.map(({ status, label, colour }) => {
              const colProjects = filteredProjects.filter((p) => p.status === status);
              return (
                <div
                  key={status}
                  className="flex-shrink-0 w-[280px] md:flex-1 md:min-w-[220px]"
                >
                  <div className="flex items-center gap-2 mb-3 px-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colour }} />
                    <span className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                      {label}
                    </span>
                    <span className="text-xs text-[var(--text-tertiary)]">
                      ({colProjects.length})
                    </span>
                  </div>

                  <div
                    className="space-y-2 min-h-[200px] p-2 rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      const projectId = e.dataTransfer.getData('projectId');
                      if (projectId) updateProject(projectId, { status });
                    }}
                  >
                    <AnimatePresence>
                      {colProjects.map((project) => {
                        const domain = getDomain(project.domainId);
                        const pTasks = getProjectTasks(project.id);
                        const doneTasks = pTasks.filter((t) => t.status === 'done').length;

                        return (
                          <motion.div
                            key={project.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            draggable
                            onDragStart={(e) => {
                              (e as unknown as DragEvent).dataTransfer?.setData('projectId', project.id);
                            }}
                            className="cursor-grab active:cursor-grabbing"
                          >
                            <Card
                              padding="sm"
                              elevated
                              onClick={() => navigate(`/projects/${project.id}`)}
                              className="hover:border-[var(--border-strong)] transition-colors"
                            >
                              {domain && (
                                <div className="flex items-center gap-1.5 mb-1.5">
                                  <div
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: `var(--domain-${domain.colourKey})` }}
                                  />
                                  <span className="text-[10px] text-[var(--text-tertiary)]">{domain.name}</span>
                                </div>
                              )}
                              <h4 className="text-sm font-medium">{project.title}</h4>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-xs text-[var(--text-tertiary)]" style={{ fontFamily: 'var(--font-mono)' }}>
                                  {pTasks.length > 0 ? `${doneTasks}/${pTasks.length}` : '0 tasks'}
                                </span>
                                {/* Mini progress bar */}
                                <div className="w-16 h-1 bg-[var(--bg-primary)] rounded-full overflow-hidden">
                                  <div
                                    className="h-full rounded-full"
                                    style={{
                                      width: `${project.progress}%`,
                                      backgroundColor: domain ? `var(--domain-${domain.colourKey})` : colour,
                                    }}
                                  />
                                </div>
                              </div>
                            </Card>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                    {colProjects.length === 0 && (
                      <p className="text-xs text-[var(--text-tertiary)] text-center py-8">
                        Drop here
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add project modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="New Project">
        <div className="space-y-4">
          <Input
            label="Project title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Launch Q3 strategic review"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && newTitle.trim() && handleAdd()}
          />
          <Input
            label="Description (optional)"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Brief description of the project"
          />

          <div>
            <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">
              Domain
            </label>
            <div className="flex flex-wrap gap-2">
              {domains.filter((d) => !d.isVault).map((d) => (
                <button
                  key={d.id}
                  onClick={() => setNewDomain(d.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    newDomain === d.id
                      ? 'text-[var(--text-inverse)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                  style={newDomain === d.id ? { backgroundColor: `var(--domain-${d.colourKey})` } : undefined}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Deadline"
            type="date"
            value={newDeadline}
            onChange={(e) => setNewDeadline(e.target.value)}
          />

          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={!newTitle.trim()} fullWidth>
              Create Project
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}
