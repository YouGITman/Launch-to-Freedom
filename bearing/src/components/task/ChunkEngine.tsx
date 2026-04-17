import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ChevronDownIcon, LightningIcon } from '../icons';
import type { Task } from '../../types';

interface ChunkEngineProps {
  tasks: Task[];
  chunkSize?: number;
  onComplete: (taskId: string) => void;
  getDomainColour?: (domainId: string) => string | undefined;
}

// Prioritise: North Star > Momentum > Maintenance > Reconsider > no quadrant
const QUADRANT_PRIORITY: Record<string, number> = {
  'north-star': 0,
  momentum: 1,
  maintenance: 2,
  reconsider: 3,
};

function sortByPriority(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const aPri = a.quadrant ? QUADRANT_PRIORITY[a.quadrant] ?? 4 : 4;
    const bPri = b.quadrant ? QUADRANT_PRIORITY[b.quadrant] ?? 4 : 4;
    if (aPri !== bPri) return aPri - bPri;
    // Then by due date
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return 0;
  });
}

export function ChunkEngine({
  tasks,
  chunkSize = 5,
  onComplete,
  getDomainColour,
}: ChunkEngineProps) {
  const [showAll, setShowAll] = useState(false);

  const activeTasks = useMemo(
    () => sortByPriority(tasks.filter((t) => t.status !== 'done')),
    [tasks]
  );

  const chunks = useMemo(() => {
    const result: Task[][] = [];
    for (let i = 0; i < activeTasks.length; i += chunkSize) {
      result.push(activeTasks.slice(i, i + chunkSize));
    }
    return result;
  }, [activeTasks, chunkSize]);

  const currentChunk = chunks[0] || [];
  const remainingChunks = chunks.slice(1);
  const totalRemaining = remainingChunks.reduce((sum, c) => sum + c.length, 0);

  if (activeTasks.length === 0) return null;

  const needsChunking = activeTasks.length > chunkSize;

  return (
    <div className="space-y-3">
      {needsChunking && (
        <Card padding="sm" accentColour="var(--accent-primary)">
          <div className="flex items-center gap-2">
            <LightningIcon size={14} className="text-[var(--accent-primary)]" />
            <p className="text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--accent-primary)]">Focus mode:</strong>{' '}
              {activeTasks.length} tasks chunked into groups of {chunkSize}.
              Complete this batch, then the next will appear.
            </p>
          </div>
        </Card>
      )}

      {/* Current chunk */}
      <div className="space-y-1.5">
        {needsChunking && (
          <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider px-1">
            Current Focus ({currentChunk.length})
          </p>
        )}
        <AnimatePresence>
          {currentChunk.map((task) => {
            const colour = getDomainColour?.(task.domainId);
            return (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 60, height: 0 }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-3 py-3 px-4 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
              >
                <button
                  onClick={() => onComplete(task.id)}
                  className="w-5 h-5 rounded-full border-2 border-[var(--border-strong)] flex-shrink-0 hover:border-[var(--accent-primary)] transition-colors"
                />
                {colour && (
                  <div className="w-1 h-6 rounded-full flex-shrink-0" style={{ backgroundColor: colour }} />
                )}
                <span className="flex-1 text-sm">{task.title}</span>
                {task.quadrant && (
                  <Badge
                    variant={
                      task.quadrant === 'north-star' ? 'accent'
                      : task.quadrant === 'momentum' ? 'success'
                      : task.quadrant === 'maintenance' ? 'default'
                      : 'warning'
                    }
                  >
                    {task.quadrant === 'north-star' ? 'North Star' : task.quadrant.charAt(0).toUpperCase() + task.quadrant.slice(1)}
                  </Badge>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Remaining chunks (de-emphasised) */}
      {needsChunking && totalRemaining > 0 && (
        <div>
          <button
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-2 text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors px-1"
          >
            <motion.div animate={{ rotate: showAll ? 0 : -90 }}>
              <ChevronDownIcon size={12} />
            </motion.div>
            <span>
              {totalRemaining} more task{totalRemaining !== 1 ? 's' : ''} in {remainingChunks.length} batch{remainingChunks.length !== 1 ? 'es' : ''}
            </span>
          </button>

          <AnimatePresence>
            {showAll && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mt-2 space-y-3"
              >
                {remainingChunks.map((chunk, ci) => (
                  <div key={ci} className="space-y-1 opacity-50">
                    <p className="text-xs text-[var(--text-tertiary)] px-1">
                      Batch {ci + 2}
                    </p>
                    {chunk.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 py-2 px-4 rounded-[var(--radius-md)] bg-[var(--bg-surface)]"
                      >
                        <div className="w-4 h-4 rounded-full border border-[var(--border-default)] flex-shrink-0" />
                        <span className="flex-1 text-sm text-[var(--text-tertiary)]">{task.title}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
