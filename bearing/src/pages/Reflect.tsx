import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, startOfWeek } from 'date-fns';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Slider } from '../components/ui/Slider';
import { useDomainStore } from '../stores/domainStore';
import { useTaskStore } from '../stores/taskStore';
import { useGoalStore } from '../stores/goalStore';
import { useProjectStore } from '../stores/projectStore';
import { useAIMentor } from '../hooks/useAIMentor';
import { useSettingsStore } from '../stores/settingsStore';
import { useUserStore } from '../stores/userStore';
import { buildMentorSystemPrompt } from '../utils/mentorPrompts';
import { storageGet, storageSet } from '../hooks/useStorage';
import {
  ReflectIcon,
  CheckIcon,
  CompassIcon,
  ChevronDownIcon,
} from '../components/icons';
import type { WeeklyReview } from '../types';

function getWeekKey(): string {
  return format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
}

export function Reflect() {
  const domains = useDomainStore((s) => s.domains).filter((d) => !d.isVault);
  const tasks = useTaskStore((s) => s.tasks);
  const goals = useGoalStore((s) => s.goals);
  const projects = useProjectStore((s) => s.projects);
  const settings = useSettingsStore((s) => s.settings);
  const profile = useUserStore((s) => s.profile);
  const { sendMessage, apiKeySet, isLoading } = useAIMentor();

  const weekKey = getWeekKey();

  // Load saved reviews
  const savedReviews = storageGet<WeeklyReview[]>('reviews', []);
  const existingReview = savedReviews.find((r) => r.weekOf === weekKey);

  const [step, setStep] = useState(existingReview ? 4 : 0); // 0=intro, 1=scores, 2=text, 3=ai, 4=done
  const [domainScores, setDomainScores] = useState<Record<string, number>>(
    existingReview?.domainScores || Object.fromEntries(domains.map((d) => [d.id, 50]))
  );
  const [wentWell, setWentWell] = useState(existingReview?.wentWell || '');
  const [needsAttention, setNeedsAttention] = useState(existingReview?.needsAttention || '');
  const [nextIntention, setNextIntention] = useState(existingReview?.nextIntention || '');
  const [aiReflection, setAiReflection] = useState(existingReview?.aiReflection || '');
  const [showHistory, setShowHistory] = useState(false);

  // Stats for the week
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const completedThisWeek = tasks.filter(
    (t) => t.completedAt && new Date(t.completedAt) >= weekStart
  );
  const activeTaskCount = tasks.filter((t) => t.status !== 'done').length;

  const saveReview = useCallback(
    (reflection?: string) => {
      const review: WeeklyReview = {
        id: existingReview?.id || crypto.randomUUID(),
        weekOf: weekKey,
        domainScores,
        wentWell,
        needsAttention,
        nextIntention,
        aiReflection: reflection || aiReflection,
        createdAt: existingReview?.createdAt || new Date().toISOString(),
      };
      const updated = savedReviews.filter((r) => r.weekOf !== weekKey);
      updated.unshift(review);
      storageSet('reviews', updated);
      return review;
    },
    [weekKey, domainScores, wentWell, needsAttention, nextIntention, aiReflection, existingReview, savedReviews]
  );

  const fetchAIReflection = useCallback(async () => {
    if (!apiKeySet) return;

    const systemPrompt = buildMentorSystemPrompt(settings.aiDials, profile.name, {
      domains: useDomainStore.getState().domains,
      goals,
      tasks,
      projects,
    });

    const domainSummary = domains
      .map((d) => `${d.name}: ${domainScores[d.id] || 50}/100`)
      .join(', ');

    const prompt = `The user just completed their weekly review. Here's what they shared:

Domain health scores: ${domainSummary}
What went well: "${wentWell}"
Needs attention: "${needsAttention}"
Next week's intention: "${nextIntention}"

Stats: ${completedThisWeek.length} tasks completed this week, ${activeTaskCount} still active.

Give a thoughtful, personalised reflection on their week. Acknowledge their wins, gently address what needs attention, and offer one specific suggestion for next week. Keep it to 3-5 sentences. Be warm but honest.`;

    const result = await sendMessage(prompt, systemPrompt);
    if (result) {
      setAiReflection(result);
      saveReview(result);
    }
  }, [
    apiKeySet, settings.aiDials, profile.name, domains, goals, tasks, projects,
    domainScores, wentWell, needsAttention, nextIntention,
    completedThisWeek.length, activeTaskCount, sendMessage, saveReview,
  ]);

  const pastReviews = savedReviews.filter((r) => r.weekOf !== weekKey);

  return (
    <PageWrapper title="Reflect" subtitle="Look back to move forward.">
      <div className="space-y-6 max-w-2xl mx-auto">
        {/* Weekly stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card padding="md" className="text-center">
            <p className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
              {completedThisWeek.length}
            </p>
            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Completed</p>
          </Card>
          <Card padding="md" className="text-center">
            <p className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
              {activeTaskCount}
            </p>
            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Active</p>
          </Card>
          <Card padding="md" className="text-center">
            <p className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
              {goals.length}
            </p>
            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Goals</p>
          </Card>
        </div>

        {/* Review flow */}
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="intro" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <Card padding="lg" className="text-center">
                <ReflectIcon size={36} className="mx-auto mb-4 text-[var(--accent-primary)]" />
                <h2 className="text-xl font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                  Weekly Review
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-1">
                  Week of {format(weekStart, 'd MMMM yyyy')}
                </p>
                <p className="text-sm text-[var(--text-tertiary)] mb-6">
                  Take a few minutes to reflect on your week. Rate each life domain, note what went well, and set your intention for the week ahead.
                </p>
                <Button onClick={() => setStep(1)} fullWidth>
                  Begin Review
                </Button>
              </Card>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="scores" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <Card padding="lg">
                <h3 className="text-lg font-semibold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                  How did each area feel this week?
                </h3>
                <p className="text-xs text-[var(--text-tertiary)] mb-6">
                  0 = neglected, 100 = thriving
                </p>
                <div className="space-y-5">
                  {domains.map((domain) => (
                    <div key={domain.id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium">{domain.name}</span>
                        <span
                          className="text-xs font-mono"
                          style={{ color: `var(--domain-${domain.colourKey})` }}
                        >
                          {domainScores[domain.id] || 50}
                        </span>
                      </div>
                      <Slider
                        value={domainScores[domain.id] || 50}
                        onChange={(val) =>
                          setDomainScores((prev) => ({ ...prev, [domain.id]: val }))
                        }
                        min={0}
                        max={100}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 mt-6">
                  <Button variant="ghost" onClick={() => setStep(0)}>Back</Button>
                  <Button onClick={() => setStep(2)} fullWidth>Next</Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="text" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <Card padding="lg">
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-medium block mb-2">What went well this week?</label>
                    <textarea
                      value={wentWell}
                      onChange={(e) => setWentWell(e.target.value)}
                      placeholder="Celebrate your wins, even the small ones..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)] resize-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium block mb-2">What needs attention?</label>
                    <textarea
                      value={needsAttention}
                      onChange={(e) => setNeedsAttention(e.target.value)}
                      placeholder="What felt off or got neglected?"
                      rows={3}
                      className="w-full px-4 py-3 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)] resize-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium block mb-2">What's your intention for next week?</label>
                    <textarea
                      value={nextIntention}
                      onChange={(e) => setNextIntention(e.target.value)}
                      placeholder="One clear focus for the week ahead..."
                      rows={2}
                      className="w-full px-4 py-3 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)] resize-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                  <Button
                    onClick={() => {
                      saveReview();
                      if (apiKeySet) {
                        setStep(3);
                        fetchAIReflection();
                      } else {
                        setStep(4);
                      }
                    }}
                    fullWidth
                  >
                    {apiKeySet ? 'Get AI Reflection' : 'Complete Review'}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="ai" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <Card padding="lg">
                <div className="flex items-center gap-2 mb-4">
                  <CompassIcon size={18} className="text-[var(--accent-primary)]" />
                  <h3 className="text-sm font-medium text-[var(--accent-primary)] uppercase tracking-wider">
                    Mentor Reflection
                  </h3>
                </div>

                {isLoading ? (
                  <div className="space-y-3 py-4">
                    <div className="h-3 skeleton w-full" />
                    <div className="h-3 skeleton w-5/6" />
                    <div className="h-3 skeleton w-4/6" />
                    <p className="text-xs text-[var(--text-tertiary)] mt-3 text-center">
                      The Mentor is reflecting on your week...
                    </p>
                  </div>
                ) : aiReflection ? (
                  <div>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                      {aiReflection}
                    </p>
                    <div className="mt-6">
                      <Button onClick={() => setStep(4)} fullWidth>
                        Done
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-[var(--text-tertiary)]">
                      Couldn't get a reflection this time.
                    </p>
                    <Button variant="ghost" onClick={() => setStep(4)} className="mt-3">
                      Skip
                    </Button>
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              {/* Current review summary */}
              {existingReview && (
                <Card padding="lg" accentColour="var(--accent-primary)">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckIcon size={16} className="text-[var(--color-success)]" />
                    <h3 className="text-sm font-medium">
                      Review for week of {format(new Date(existingReview.weekOf), 'd MMM yyyy')}
                    </h3>
                  </div>

                  {/* Domain scores summary */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {domains.map((d) => {
                      const score = existingReview.domainScores[d.id] || 0;
                      return (
                        <div key={d.id} className="flex items-center gap-2">
                          <div
                            className="h-1.5 rounded-full flex-1"
                            style={{ backgroundColor: 'var(--bg-elevated)' }}
                          >
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${score}%`,
                                backgroundColor: `var(--domain-${d.colourKey})`,
                              }}
                            />
                          </div>
                          <span className="text-xs text-[var(--text-tertiary)] w-16 truncate">
                            {d.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {existingReview.wentWell && (
                    <div className="mb-3">
                      <p className="text-xs font-medium text-[var(--text-tertiary)] mb-1">Went well</p>
                      <p className="text-sm text-[var(--text-secondary)]">{existingReview.wentWell}</p>
                    </div>
                  )}
                  {existingReview.needsAttention && (
                    <div className="mb-3">
                      <p className="text-xs font-medium text-[var(--text-tertiary)] mb-1">Needs attention</p>
                      <p className="text-sm text-[var(--text-secondary)]">{existingReview.needsAttention}</p>
                    </div>
                  )}
                  {existingReview.nextIntention && (
                    <div className="mb-3">
                      <p className="text-xs font-medium text-[var(--text-tertiary)] mb-1">Next week's intention</p>
                      <p className="text-sm text-[var(--text-secondary)]">{existingReview.nextIntention}</p>
                    </div>
                  )}
                  {existingReview.aiReflection && (
                    <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
                      <div className="flex items-center gap-1.5 mb-2">
                        <CompassIcon size={14} className="text-[var(--accent-primary)]" />
                        <p className="text-xs font-medium text-[var(--accent-primary)]">Mentor Reflection</p>
                      </div>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {existingReview.aiReflection}
                      </p>
                    </div>
                  )}

                  <Button
                    variant="ghost"
                    onClick={() => setStep(0)}
                    className="mt-4"
                    fullWidth
                  >
                    Redo This Week's Review
                  </Button>
                </Card>
              )}

              {!existingReview && (
                <Card padding="lg" className="text-center">
                  <ReflectIcon size={32} className="mx-auto mb-3 text-[var(--text-tertiary)]" />
                  <p className="text-[var(--text-secondary)]">
                    No review for this week yet.
                  </p>
                  <Button onClick={() => setStep(0)} className="mt-4">
                    Start Review
                  </Button>
                </Card>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Past reviews */}
        {pastReviews.length > 0 && (
          <div>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
            >
              <span>Past Reviews ({pastReviews.length})</span>
              <motion.div animate={{ rotate: showHistory ? 0 : -90 }}>
                <ChevronDownIcon size={14} />
              </motion.div>
            </button>

            <AnimatePresence>
              {showHistory && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mt-3 space-y-3"
                >
                  {pastReviews.map((review) => (
                    <Card key={review.id} padding="md">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium">
                          Week of {format(new Date(review.weekOf), 'd MMM yyyy')}
                        </h4>
                      </div>
                      {review.wentWell && (
                        <p className="text-xs text-[var(--text-secondary)] mb-1">
                          <span className="text-[var(--text-tertiary)]">Well:</span> {review.wentWell}
                        </p>
                      )}
                      {review.nextIntention && (
                        <p className="text-xs text-[var(--text-secondary)]">
                          <span className="text-[var(--text-tertiary)]">Intention:</span> {review.nextIntention}
                        </p>
                      )}
                      {review.aiReflection && (
                        <div className="mt-2 pt-2 border-t border-[var(--border-subtle)]">
                          <p className="text-xs text-[var(--text-secondary)] italic">
                            {review.aiReflection}
                          </p>
                        </div>
                      )}
                    </Card>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
