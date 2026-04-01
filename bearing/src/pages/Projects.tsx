import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PlusIcon } from '../components/icons';

export function Projects() {
  return (
    <PageWrapper title="Projects" subtitle="Everything you're building across your life.">
      <Card padding="lg" className="text-center">
        <p className="text-[var(--text-secondary)]">
          No projects yet. Start by creating a goal in one of your domains.
        </p>
        <Button className="mt-4" icon={<PlusIcon size={16} />}>
          New Project
        </Button>
      </Card>
    </PageWrapper>
  );
}
