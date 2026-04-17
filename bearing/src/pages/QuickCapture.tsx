import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';

import { useCaptureStore } from '../stores/captureStore';
import { useTaskStore } from '../stores/taskStore';
import { useGoalStore } from '../stores/goalStore';
import { useDomainStore } from '../stores/domainStore';
import { useAIMentor } from '../hooks/useAIMentor';
import { useSettingsStore } from '../stores/settingsStore';
import { useUserStore } from '../stores/userStore';
import { buildMentorSystemPrompt, buildTriagePrompt } from '../utils/mentorPrompts';
import {
  ArrowRightIcon,
  InboxIcon,
  LightningIcon,
  TargetIcon,
  XIcon,
  CompassIcon,
} from '../components/icons';
import { formatDistanceToNow } from 'date-fns';
import type { CompassQuadrant } from '../types';

export function QuickCapture() {
  const [text, setText] = useState('');
  const items = useCaptureStore((s) => s.items);
  const addCapture = useCaptureStore((s) => s.addCapture);
  const removeCapture = useCaptureStore((s) => s.removeCapture);
  const addTask = useTaskStore((s) => s.addTask);
  const addGoal = useGoalStore((s) => s.addGoal);
  const domains = useDomainStore((s) => s.domains).filter((d) => !d.isVault);

  const { sendMessage, apiKeySet } = useAIMentor();
  const settings = useSettingsStore((s) => s.settings);
  const profile = useUserStore((s) => s.profile);

  const [convertItem, setConvertItem] = useState<string | null>(null);
  const [convertType, setConvertType] = useState<'task' | 'goal'>('task');
  const [convertDomain, setConvertDomain] = useState(domains[0]?.id || '');
  const [convertQuadrant, setConvertQuadrant] = useState<CompassQuadrant>('momentum');
  const [triaging, setTriaging] = useState(false);
  const [triageResults, setTriageResults] = useState<Record<string, { type: string; domain: string; reason: string }>>({});

  const unprocessed = items.filter((i) => !i.processed);
  const currentConvert = items.find((i) => i.id === convertItem);

  const handleTriage = async () => {
    if (unprocessed.length === 0 || !apiKeySet) return;
    setTriaging(true);
    const systemPrompt = buildMentorSystemPrompt(settings.aiDials, profile.name);
    const triagePrompt = buildTriagePrompt(
      unprocessed.map((i) => ({ text: i.rawText, id: i.id })),
      domains
    );
    const result = await sendMessage(triagePrompt, systemPrompt);
    if (result) {
      try {
        const jsonMatch = result.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]) as { id: string; type: string; domain: string; reason: string }[];
          const map: Record<string, { type: string; domain: string; reason: string }> = {};
          parsed.forEach((r) => { map[r.id] = { type: r.type, domain: r.domain, reason: r.reason }; });
          setTriageResults(map);
        }
      } catch { /* parsing failed */ }
    }
    setTriaging(false);
  };

  const handleCapture = () => {
    if (!text.trim()) return;
    addCapture(text.trim());
    setText('');
  };

  const handleConvert = () => {
    if (!currentConvert || !convertDomain) return;

    if (convertType === 'task') {
      addTask({
        title: currentConvert.rawText,
        domainId: convertDomain,
        status: 'todo',
        quadrant: convertQuadrant,
        level: 'task',
      });
    } else {
      addGoal({
        title: currentConvert.rawText,
        domainId: convertDomain,
        deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        milestones: [],
        description: '',
      });
    }
    removeCapture(currentConvert.id);
    setConvertItem(null);
  };

  return (
    <PageWrapper>
      <div className="max-w-2xl mx-auto space-y-8 pt-4 md:pt-12">
        {/* Capture input */}
        <div className="space-y-4">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What's on your mind?"
            autoFocus
            className="w-full text-2xl md:text-3xl bg-transparent border-none outline-none text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
            style={{ fontFamily: 'var(--font-display)' }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCapture();
            }}
          />
          <div className="flex justify-end">
            <Button
              disabled={!text.trim()}
              icon={<ArrowRightIcon size={16} />}
              onClick={handleCapture}
            >
              Capture
            </Button>
          </div>
        </div>

        {/* Inbox */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <InboxIcon size={18} className="text-[var(--text-tertiary)]" />
            <h3 className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
              Inbox
            </h3>
            {unprocessed.length > 0 && (
              <span className="text-xs text-[var(--text-tertiary)]">
                ({unprocessed.length})
              </span>
            )}
            {apiKeySet && unprocessed.length > 0 && (
              <Button
                size="sm"
                variant="ghost"
                icon={<CompassIcon size={12} />}
                onClick={handleTriage}
                disabled={triaging}
                className="ml-auto"
              >
                {triaging ? 'Triaging...' : 'AI Triage'}
              </Button>
            )}
          </div>

          {unprocessed.length === 0 ? (
            <Card padding="lg" className="text-center">
              <p className="text-[var(--text-secondary)]">
                Your inbox is empty. Capture a thought above.
              </p>
            </Card>
          ) : (
            <div className="space-y-2">
              <AnimatePresence>
                {unprocessed.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -30, height: 0 }}
                  >
                    <Card padding="md">
                      <p className="text-[var(--text-primary)] mb-2">{item.rawText}</p>
                      {triageResults[item.id] && (
                        <div className="mb-2">
                          <button
                            onClick={() => {
                              const tr = triageResults[item.id];
                              const matchedDomain = domains.find(
                                (d) => d.name.toLowerCase().includes(tr.domain.toLowerCase())
                              );
                              setConvertItem(item.id);
                              setConvertType(tr.type === 'goal' ? 'goal' : 'task');
                              if (matchedDomain) setConvertDomain(matchedDomain.id);
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--accent-primary-subtle)] text-xs text-[var(--accent-primary)] hover:bg-[var(--accent-primary-muted)] transition-colors"
                          >
                            <CompassIcon size={10} />
                            AI: {triageResults[item.id].type} in {triageResults[item.id].domain}
                          </button>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[var(--text-tertiary)]" style={{ fontFamily: 'var(--font-mono)' }}>
                          {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        </span>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={<LightningIcon size={12} />}
                            onClick={() => {
                              setConvertItem(item.id);
                              setConvertType('task');
                            }}
                          >
                            Task
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={<TargetIcon size={12} />}
                            onClick={() => {
                              setConvertItem(item.id);
                              setConvertType('goal');
                            }}
                          >
                            Goal
                          </Button>
                          <button
                            onClick={() => removeCapture(item.id)}
                            className="p-1.5 rounded text-[var(--text-tertiary)] hover:text-[var(--color-danger)] transition-colors"
                          >
                            <XIcon size={14} />
                          </button>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Convert modal */}
      <Modal
        open={!!convertItem}
        onClose={() => setConvertItem(null)}
        title={convertType === 'task' ? 'Create Task' : 'Create Goal'}
      >
        {currentConvert && (
          <div className="space-y-4">
            <Card padding="sm" className="bg-[var(--bg-elevated)]">
              <p className="text-sm text-[var(--text-secondary)]">"{currentConvert.rawText}"</p>
            </Card>

            <div>
              <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">
                Domain
              </label>
              <div className="flex flex-wrap gap-2">
                {domains.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setConvertDomain(d.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      convertDomain === d.id
                        ? 'text-[var(--text-inverse)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                    style={convertDomain === d.id ? { backgroundColor: `var(--domain-${d.colourKey})` } : undefined}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            </div>

            {convertType === 'task' && (
              <div>
                <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">
                  Priority
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['north-star', 'momentum', 'maintenance', 'reconsider'] as CompassQuadrant[]).map((q) => (
                    <button
                      key={q}
                      onClick={() => setConvertQuadrant(q)}
                      className={`p-2 rounded-[var(--radius-md)] border text-left text-xs transition-colors ${
                        convertQuadrant === q
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-subtle)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {q === 'north-star' ? 'North Star' : q === 'momentum' ? 'Momentum' : q === 'maintenance' ? 'Maintenance' : 'Reconsider'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button variant="ghost" onClick={() => setConvertItem(null)}>
                Cancel
              </Button>
              <Button onClick={handleConvert} fullWidth>
                Create {convertType === 'task' ? 'Task' : 'Goal'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PageWrapper>
  );
}
