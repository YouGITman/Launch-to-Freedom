import { PageWrapper } from '../components/layout/PageWrapper';
import { LockIcon } from '../components/icons';

export function Vault() {
  return (
    <PageWrapper>
      <div className="max-w-md mx-auto text-center space-y-8 pt-16">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[var(--bg-elevated)]">
          <LockIcon size={36} className="text-[var(--text-tertiary)]" />
        </div>
        <div>
          <h2
            className="text-2xl font-semibold"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            The Vault
          </h2>
          <p className="mt-2 text-[var(--text-secondary)]">
            PIN-protected private space — coming in Phase 5.
          </p>
        </div>
      </div>
    </PageWrapper>
  );
}
