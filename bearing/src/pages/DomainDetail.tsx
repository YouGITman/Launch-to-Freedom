import { useParams, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useDomainStore } from '../stores/domainStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ChevronLeftIcon, PlusIcon } from '../components/icons';

export function DomainDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const domains = useDomainStore((s) => s.domains);
  const domain = domains.find((d) => d.id === id);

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

        <div className="flex items-center gap-4">
          <div
            className="w-3 h-12 rounded-full"
            style={{ backgroundColor: colourVar }}
          />
          <h1
            className="text-3xl font-semibold"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {domain.name}
          </h1>
        </div>

        <Card padding="lg">
          <p className="text-[var(--text-secondary)]">
            No goals yet in this domain. Create your first goal to get started.
          </p>
          <Button className="mt-4" icon={<PlusIcon size={16} />}>
            Add Goal
          </Button>
        </Card>

        <Card padding="lg">
          <h3 className="font-semibold mb-3" style={{ fontFamily: 'var(--font-display)' }}>
            Active Projects
          </h3>
          <p className="text-sm text-[var(--text-tertiary)]">No projects yet.</p>
        </Card>
      </div>
    </PageWrapper>
  );
}
