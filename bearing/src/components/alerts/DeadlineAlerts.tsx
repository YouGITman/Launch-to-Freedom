import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useTaskStore } from '../../stores/taskStore';
import { useGoalStore } from '../../stores/goalStore';
import { useProjectStore } from '../../stores/projectStore';
import { useDomainStore } from '../../stores/domainStore';
import { ClockIcon, FlagIcon } from '../icons';

interface DeadlineItem {
  id: string;
  title: string;
  type: 'task' | 'goal' | 'project';
  dueDate: string;
  daysLeft: number;
  domainName?: string;
  domainColour?: string;
}

export function DeadlineAlerts() {
  const tasks = useTaskStore((s) => s.tasks);
  const goals = useGoalStore((s) => s.goals);
  const projects = useProjectStore((s) => s.projects);
  const domains = useDomainStore((s) => s.domains);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const items: DeadlineItem[] = [];

  // Tasks with due dates
  tasks
    .filter((t) => t.status !== 'done' && t.dueDate)
    .forEach((t) => {
      const due = new Date(t.dueDate!);
      const daysLeft = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (daysLeft <= 3) {
        const domain = domains.find((d) => d.id === t.domainId);
        items.push({
          id: t.id,
          title: t.title,
          type: 'task',
          dueDate: t.dueDate!,
          daysLeft,
          domainName: domain?.name,
          domainColour: domain ? `var(--domain-${domain.colourKey})` : undefined,
        });
      }
    });

  // Goals with deadlines
  goals.forEach((g) => {
    if (!g.deadline) return;
    const due = new Date(g.deadline);
    const daysLeft = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 7) {
      const domain = domains.find((d) => d.id === g.domainId);
      items.push({
        id: g.id,
        title: g.title,
        type: 'goal',
        dueDate: g.deadline,
        daysLeft,
        domainName: domain?.name,
        domainColour: domain ? `var(--domain-${domain.colourKey})` : undefined,
      });
    }
  });

  // Projects with deadlines
  projects
    .filter((p) => p.status !== 'complete')
    .forEach((p) => {
      if (!p.deadline) return;
      const due = new Date(p.deadline);
      const daysLeft = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (daysLeft <= 7) {
        const domain = domains.find((d) => d.id === p.domainId);
        items.push({
          id: p.id,
          title: p.title,
          type: 'project',
          dueDate: p.deadline,
          daysLeft,
          domainName: domain?.name,
          domainColour: domain ? `var(--domain-${domain.colourKey})` : undefined,
        });
      }
    });

  // Sort by urgency
  items.sort((a, b) => a.daysLeft - b.daysLeft);

  if (items.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-1">
        <ClockIcon size={14} className="text-[var(--color-warning)]" />
        <span className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
          Upcoming Deadlines
        </span>
      </div>
      <AnimatePresence>
        {items.slice(0, 5).map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <Card padding="sm">
              <div className="flex items-center gap-3">
                {item.domainColour && (
                  <div
                    className="w-1 h-8 rounded-full flex-shrink-0"
                    style={{ backgroundColor: item.domainColour }}
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-[var(--text-tertiary)] uppercase">
                      {item.type}
                    </span>
                    {item.domainName && (
                      <span className="text-[10px] text-[var(--text-tertiary)]">
                        {item.domainName}
                      </span>
                    )}
                  </div>
                </div>
                <Badge
                  variant={
                    item.daysLeft < 0
                      ? 'danger'
                      : item.daysLeft === 0
                      ? 'warning'
                      : item.daysLeft <= 2
                      ? 'warning'
                      : 'default'
                  }
                >
                  {item.daysLeft < 0 ? (
                    <>
                      <FlagIcon size={10} /> Overdue
                    </>
                  ) : item.daysLeft === 0 ? (
                    'Today'
                  ) : item.daysLeft === 1 ? (
                    'Tomorrow'
                  ) : (
                    `${item.daysLeft}d left`
                  )}
                </Badge>
              </div>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
