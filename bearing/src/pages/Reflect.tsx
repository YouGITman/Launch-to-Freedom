import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { ReflectIcon } from '../components/icons';

export function Reflect() {
  return (
    <PageWrapper title="Reflect" subtitle="Look back to move forward.">
      <Card padding="lg" className="text-center">
        <ReflectIcon size={32} className="mx-auto mb-3 text-[var(--text-tertiary)]" />
        <p className="text-[var(--text-secondary)]">
          Weekly and monthly reviews — coming in Phase 5.
        </p>
      </Card>
    </PageWrapper>
  );
}
