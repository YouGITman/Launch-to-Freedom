import { useParams, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/PageWrapper';
import { ChevronLeftIcon } from '../components/icons';

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <PageWrapper>
      <div className="space-y-6">
        <button
          onClick={() => navigate('/projects')}
          className="flex items-center gap-1 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
        >
          <ChevronLeftIcon size={16} />
          Back to Projects
        </button>
        <p className="text-[var(--text-secondary)]">
          Project detail view — coming in Phase 3. (ID: {id})
        </p>
      </div>
    </PageWrapper>
  );
}
