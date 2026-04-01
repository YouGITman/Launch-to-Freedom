import { PageWrapper } from '../components/layout/PageWrapper';
import { useUserStore } from '../stores/userStore';
import { useDomainStore } from '../stores/domainStore';
import { Card } from '../components/ui/Card';
import { CompassIcon, StarIcon } from '../components/icons';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function Compass() {
  const name = useUserStore((s) => s.profile.name);
  const domains = useDomainStore((s) => s.domains);

  return (
    <PageWrapper>
      <div className="space-y-8">
        {/* Greeting */}
        <div>
          <h1
            className="text-3xl md:text-4xl font-semibold tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {getGreeting()}, {name || 'there'}.
          </h1>
          <p className="mt-2 text-lg text-[var(--text-secondary)]">
            Here's your bearing.
          </p>
        </div>

        {/* Life Balance Rings placeholder */}
        <Card padding="lg" className="flex flex-col items-center justify-center min-h-[300px]">
          <div className="relative w-48 h-48 flex items-center justify-center">
            {domains.filter(d => !d.isVault).map((domain, i) => {
              const total = domains.filter(d => !d.isVault).length;
              const size = 180 - i * (120 / total);
              const colourVar = `var(--domain-${domain.colourKey})`;
              return (
                <div
                  key={domain.id}
                  className="absolute rounded-full border-[3px] opacity-60"
                  style={{
                    width: size,
                    height: size,
                    borderColor: colourVar,
                  }}
                />
              );
            })}
            <CompassIcon size={32} className="text-[var(--accent-primary)] relative z-10" />
          </div>
          <p className="mt-6 text-sm text-[var(--text-tertiary)]">
            Life Balance Rings — full visualisation coming in Phase 2
          </p>
        </Card>

        {/* What matters most */}
        <Card elevated padding="lg" accentColour="var(--accent-primary)">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[var(--accent-primary-muted)] flex items-center justify-center flex-shrink-0">
              <StarIcon size={20} className="text-[var(--accent-primary)]" />
            </div>
            <div>
              <h3 className="font-semibold text-lg" style={{ fontFamily: 'var(--font-display)' }}>
                What matters most right now
              </h3>
              <p className="mt-1 text-[var(--text-secondary)]">
                Set up your first goal in any domain to see your top priority here.
              </p>
            </div>
          </div>
        </Card>

        {/* Quick stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Tasks today', value: '0' },
            { label: 'Active projects', value: '0' },
            { label: 'Streak', value: '0 days' },
            { label: 'Upcoming', value: '0 deadlines' },
          ].map((stat) => (
            <Card key={stat.label} padding="sm" className="text-center">
              <p className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-mono)' }}>
                {stat.value}
              </p>
              <p className="text-xs text-[var(--text-tertiary)] mt-1">{stat.label}</p>
            </Card>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
