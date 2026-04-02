import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useUserStore } from '../stores/userStore';
import { useDomainStore } from '../stores/domainStore';
import { useTaskStore } from '../stores/taskStore';
import { useGoalStore } from '../stores/goalStore';
import { useProjectStore } from '../stores/projectStore';
import { Card } from '../components/ui/Card';
import { AISuggestionCard } from '../components/ai/AISuggestionCard';
import { MentorChat } from '../components/ai/MentorChat';
import { DeadlineAlerts } from '../components/alerts/DeadlineAlerts';
import { Button } from '../components/ui/Button';
import { StarIcon, LightningIcon, FireIcon, CalendarIcon, CheckIcon, CompassIcon } from '../components/icons';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function LifeBalanceRings({
  domains,
  domainHealth,
  onRingClick,
}: {
  domains: { id: string; name: string; colourKey: string; isVault: boolean }[];
  domainHealth: Record<string, number>;
  onRingClick: (id: string) => void;
}) {
  const visibleDomains = domains.filter((d) => !d.isVault);
  const ringCount = visibleDomains.length;
  const size = 280;
  const centre = size / 2;
  const maxRadius = size / 2 - 12;
  const minRadius = 36;

  return (
    <div className="flex items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {visibleDomains.map((domain, i) => {
          const radius = maxRadius - (i * (maxRadius - minRadius)) / Math.max(ringCount - 1, 1);
          const health = domainHealth[domain.id] || 0;
          const circumference = 2 * Math.PI * radius;
          const dashOffset = circumference * (1 - health / 100);
          const colourVar = `var(--domain-${domain.colourKey})`;

          return (
            <g key={domain.id} onClick={() => onRingClick(domain.id)} className="cursor-pointer">
              {/* Background ring */}
              <circle
                cx={centre}
                cy={centre}
                r={radius}
                fill="none"
                stroke="var(--bg-elevated)"
                strokeWidth={8}
                opacity={0.5}
              />
              {/* Health arc */}
              <motion.circle
                cx={centre}
                cy={centre}
                r={radius}
                fill="none"
                stroke={colourVar}
                strokeWidth={8}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 1, delay: i * 0.1, ease: 'easeOut' }}
                transform={`rotate(-90 ${centre} ${centre})`}
                opacity={0.8}
              />
              {/* Hover tooltip area (invisible wider ring) */}
              <circle
                cx={centre}
                cy={centre}
                r={radius}
                fill="none"
                stroke="transparent"
                strokeWidth={16}
              >
                <title>{domain.name}: {health}%</title>
              </circle>
            </g>
          );
        })}
        {/* Centre label */}
        <text
          x={centre}
          y={centre - 6}
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="11"
          fontFamily="var(--font-display)"
          fontWeight="600"
        >
          Life
        </text>
        <text
          x={centre}
          y={centre + 10}
          textAnchor="middle"
          fill="var(--text-tertiary)"
          fontSize="10"
          fontFamily="var(--font-body)"
        >
          Balance
        </text>
      </svg>
    </div>
  );
}

function RingLegend({
  domains,
  domainHealth,
}: {
  domains: { id: string; name: string; colourKey: string; isVault: boolean }[];
  domainHealth: Record<string, number>;
}) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center mt-4">
      {domains
        .filter((d) => !d.isVault)
        .map((d) => (
          <div key={d.id} className="flex items-center gap-2">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: `var(--domain-${d.colourKey})` }}
            />
            <span className="text-xs text-[var(--text-tertiary)]">
              {d.name} <span style={{ fontFamily: 'var(--font-mono)' }}>{domainHealth[d.id] || 0}%</span>
            </span>
          </div>
        ))}
    </div>
  );
}

export function Compass() {
  const navigate = useNavigate();
  const name = useUserStore((s) => s.profile.name);
  const domains = useDomainStore((s) => s.domains);
  const tasks = useTaskStore((s) => s.tasks);
  const goals = useGoalStore((s) => s.goals);
  const projects = useProjectStore((s) => s.projects);
  const [mentorOpen, setMentorOpen] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const tasksCompletedToday = useMemo(
    () => tasks.filter((t) => t.completedAt?.startsWith(today)).length,
    [tasks, today]
  );

  const activeTasks = useMemo(
    () => tasks.filter((t) => t.status !== 'done'),
    [tasks]
  );

  const activeProjects = useMemo(
    () => projects.filter((p) => p.status !== 'complete').length,
    [projects]
  );

  const upcomingDeadlines = useMemo(() => {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const weekStr = nextWeek.toISOString().split('T')[0];
    return [
      ...goals.filter((g) => g.deadline && g.deadline <= weekStr),
      ...projects.filter((p) => p.deadline && p.deadline <= weekStr && p.status !== 'complete'),
    ].length;
  }, [goals, projects]);

  // Calculate domain health based on activity
  const domainHealth = useMemo(() => {
    const health: Record<string, number> = {};
    for (const domain of domains) {
      const domainGoals = goals.filter((g) => g.domainId === domain.id);
      const domainTasks = tasks.filter((t) => t.domainId === domain.id);
      const domainProjects = projects.filter((p) => p.domainId === domain.id);

      const hasGoals = domainGoals.length > 0 ? 25 : 0;
      const hasTasks = domainTasks.length > 0 ? 20 : 0;
      const hasProjects = domainProjects.length > 0 ? 15 : 0;

      const completedTasks = domainTasks.filter((t) => t.status === 'done').length;
      const totalTasks = domainTasks.length;
      const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 40 : 0;

      health[domain.id] = Math.min(100, Math.round(hasGoals + hasTasks + hasProjects + completionRate));
    }
    return health;
  }, [domains, goals, tasks, projects]);

  // Find highest priority item
  const topPriority = useMemo(() => {
    const northStar = activeTasks.find((t) => t.quadrant === 'north-star');
    if (northStar) return { type: 'task', title: northStar.title, domainId: northStar.domainId };
    const momentum = activeTasks.find((t) => t.quadrant === 'momentum');
    if (momentum) return { type: 'task', title: momentum.title, domainId: momentum.domainId };
    if (activeTasks.length > 0) return { type: 'task', title: activeTasks[0].title, domainId: activeTasks[0].domainId };
    return null;
  }, [activeTasks]);

  const topPriorityDomain = topPriority
    ? domains.find((d) => d.id === topPriority.domainId)
    : null;

  // Streak: count consecutive days with completed tasks
  const streak = useMemo(() => {
    const completedDates = new Set(
      tasks
        .filter((t) => t.completedAt)
        .map((t) => t.completedAt!.split('T')[0])
    );
    let count = 0;
    const d = new Date();
    while (true) {
      const dateStr = d.toISOString().split('T')[0];
      if (completedDates.has(dateStr)) {
        count++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [tasks]);

  return (
    <PageWrapper>
      <div className="space-y-8">
        {/* Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1
            className="text-3xl md:text-4xl font-semibold tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {getGreeting()}, {name || 'there'}.
          </h1>
          <p className="mt-2 text-lg text-[var(--text-secondary)]">
            Here's your bearing.
          </p>
        </motion.div>

        {/* Life Balance Rings */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card padding="lg">
            <LifeBalanceRings
              domains={domains}
              domainHealth={domainHealth}
              onRingClick={(id) => {
                const domain = domains.find((d) => d.id === id);
                if (domain?.isVault) navigate('/vault');
                else navigate(`/domains/${id}`);
              }}
            />
            <RingLegend domains={domains} domainHealth={domainHealth} />
          </Card>
        </motion.div>

        {/* AI Focus suggestion */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <AISuggestionCard type="focus" />
        </motion.div>

        {/* Deadline Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <DeadlineAlerts />
        </motion.div>

        {/* What matters most */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card elevated padding="lg" accentColour="var(--accent-primary)">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[var(--accent-primary-muted)] flex items-center justify-center flex-shrink-0">
                <StarIcon size={20} className="text-[var(--accent-primary)]" />
              </div>
              <div>
                <h3 className="font-semibold text-lg" style={{ fontFamily: 'var(--font-display)' }}>
                  What matters most right now
                </h3>
                {topPriority ? (
                  <div className="mt-2">
                    <p className="text-[var(--text-primary)]">{topPriority.title}</p>
                    {topPriorityDomain && (
                      <span
                        className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: `color-mix(in srgb, var(--domain-${topPriorityDomain.colourKey}) 15%, transparent)`,
                          color: `var(--domain-${topPriorityDomain.colourKey})`,
                        }}
                      >
                        {topPriorityDomain.name}
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mt-1 text-[var(--text-secondary)]">
                    Add a task or goal to see your top priority here.
                  </p>
                )}
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Quick stats */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3"
        >
          {[
            { label: 'Tasks today', value: String(tasksCompletedToday), icon: CheckIcon, colour: 'var(--color-success)' },
            { label: 'Active projects', value: String(activeProjects), icon: LightningIcon, colour: 'var(--color-info)' },
            { label: 'Streak', value: `${streak} day${streak !== 1 ? 's' : ''}`, icon: FireIcon, colour: 'var(--color-warning)' },
            { label: 'Upcoming', value: `${upcomingDeadlines}`, icon: CalendarIcon, colour: 'var(--text-tertiary)' },
          ].map(({ label, value, icon: Icon, colour }) => (
            <Card key={label} padding="sm" className="text-center">
              <Icon size={16} className="mx-auto mb-1.5" style={{ color: colour }} />
              <p className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-mono)' }}>
                {value}
              </p>
              <p className="text-xs text-[var(--text-tertiary)] mt-1">{label}</p>
            </Card>
          ))}
        </motion.div>

        {/* Recent activity */}
        {tasks.filter((t) => t.completedAt).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-3">
              Recent Activity
            </h3>
            <div className="space-y-2">
              {tasks
                .filter((t) => t.completedAt)
                .sort((a, b) => (b.completedAt! > a.completedAt! ? 1 : -1))
                .slice(0, 5)
                .map((task) => {
                  const domain = domains.find((d) => d.id === task.domainId);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 py-2 px-3 rounded-[var(--radius-md)] bg-[var(--bg-surface)]"
                    >
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: domain ? `var(--domain-${domain.colourKey})` : 'var(--text-tertiary)' }}
                      />
                      <span className="text-sm text-[var(--text-secondary)] line-through flex-1 truncate">
                        {task.title}
                      </span>
                      <span className="text-xs text-[var(--text-tertiary)]" style={{ fontFamily: 'var(--font-mono)' }}>
                        {new Date(task.completedAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}
            </div>
          </motion.div>
        )}
        {/* Mentor button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex justify-center"
        >
          <Button
            variant="ghost"
            icon={<CompassIcon size={16} />}
            onClick={() => setMentorOpen(true)}
          >
            Talk to your Mentor
          </Button>
        </motion.div>
      </div>

      <MentorChat
        open={mentorOpen}
        onClose={() => setMentorOpen(false)}
        title="Your Mentor"
      />
    </PageWrapper>
  );
}
