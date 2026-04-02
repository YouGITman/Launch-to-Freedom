import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../ui/Card';
import { CompassIcon } from '../icons';
import { useAIMentor } from '../../hooks/useAIMentor';
import { useSettingsStore } from '../../stores/settingsStore';
import { useUserStore } from '../../stores/userStore';
import { useDomainStore } from '../../stores/domainStore';
import { useGoalStore } from '../../stores/goalStore';
import { useTaskStore } from '../../stores/taskStore';
import { useProjectStore } from '../../stores/projectStore';
import { buildMentorSystemPrompt, buildFocusSuggestionPrompt } from '../../utils/mentorPrompts';

interface AISuggestionCardProps {
  type: 'focus' | 'daily';
}

export function AISuggestionCard({ type }: AISuggestionCardProps) {
  const { sendMessage, apiKeySet, isLoading } = useAIMentor();
  const settings = useSettingsStore((s) => s.settings);
  const profile = useUserStore((s) => s.profile);
  const domains = useDomainStore((s) => s.domains);
  const goals = useGoalStore((s) => s.goals);
  const tasks = useTaskStore((s) => s.tasks);
  const projects = useProjectStore((s) => s.projects);

  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fetched = useRef(false);

  const fetchSuggestion = async () => {
    if (!apiKeySet || fetched.current) return;
    fetched.current = true;
    setLoading(true);

    const systemPrompt = buildMentorSystemPrompt(settings.aiDials, profile.name, {
      domains, goals, tasks, projects,
    });

    const userPrompt =
      type === 'focus'
        ? buildFocusSuggestionPrompt(profile.name, domains, goals, tasks, projects)
        : 'Based on my tasks for today, what should I focus on first and why? Be brief — 2-3 sentences max.';

    const result = await sendMessage(userPrompt, systemPrompt);
    if (result) setSuggestion(result);
    setLoading(false);
  };

  if (!apiKeySet) return null;

  return (
    <Card padding="md" accentColour="var(--accent-primary)">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-[var(--accent-primary-muted)] flex items-center justify-center flex-shrink-0">
          <CompassIcon size={16} className="text-[var(--accent-primary)]" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-medium text-[var(--accent-primary)] uppercase tracking-wider mb-1.5">
            {type === 'focus' ? "This Week's Focus" : 'Mentor Suggestion'}
          </h4>

          <AnimatePresence mode="wait">
            {loading || isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                <div className="h-3 skeleton w-full" />
                <div className="h-3 skeleton w-3/4" />
              </motion.div>
            ) : suggestion ? (
              <motion.p
                key="suggestion"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-[var(--text-secondary)] leading-relaxed"
              >
                {suggestion}
              </motion.p>
            ) : (
              <motion.button
                key="fetch"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={fetchSuggestion}
                className="text-sm text-[var(--accent-primary)] hover:underline"
              >
                Get AI suggestion for this week
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Card>
  );
}
