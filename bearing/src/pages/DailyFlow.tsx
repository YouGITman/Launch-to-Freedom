import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PlusIcon, StarIcon, LightningIcon } from '../components/icons';
import { format } from 'date-fns';

export function DailyFlow() {
  const today = format(new Date(), 'EEEE, d MMMM yyyy');

  return (
    <PageWrapper title="Today" subtitle={today}>
      <div className="space-y-6">
        {/* Compass Matrix preview */}
        <Card padding="lg">
          <h3
            className="font-semibold mb-4"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            The Compass Matrix
          </h3>
          <div className="grid grid-cols-2 gap-2 aspect-square max-w-[400px]">
            {[
              { label: 'North Star', sub: 'High Impact / Deep Work', icon: StarIcon, colour: 'var(--accent-primary)' },
              { label: 'Momentum', sub: 'High Impact / Quick Win', icon: LightningIcon, colour: 'var(--color-success)' },
              { label: 'Reconsider', sub: 'Low Impact / Deep Work', icon: null, colour: 'var(--color-warning)' },
              { label: 'Maintenance', sub: 'Low Impact / Quick Win', icon: null, colour: 'var(--text-tertiary)' },
            ].map(({ label, sub, colour }) => (
              <div
                key={label}
                className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex flex-col justify-between"
              >
                <span className="text-xs font-medium" style={{ color: colour }}>
                  {label}
                </span>
                <span className="text-[10px] text-[var(--text-tertiary)] mt-1">{sub}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Empty task list */}
        <Card padding="lg" className="text-center">
          <p className="text-[var(--text-secondary)]">No tasks for today yet.</p>
          <Button className="mt-4" icon={<PlusIcon size={16} />}>
            Add Task
          </Button>
        </Card>
      </div>
    </PageWrapper>
  );
}
