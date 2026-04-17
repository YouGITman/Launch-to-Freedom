import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAIMentor } from '../../hooks/useAIMentor';
import { useSettingsStore } from '../../stores/settingsStore';
import { useUserStore } from '../../stores/userStore';
import { buildMentorSystemPrompt, buildGuidedCreationPrompt } from '../../utils/mentorPrompts';
import { Button } from '../ui/Button';

import { Card } from '../ui/Card';
import { CompassIcon, CheckIcon, ArrowRightIcon } from '../icons';
import type { Domain } from '../../types';

interface GuidedCreationProps {
  itemType: 'goal' | 'project';
  title: string;
  domain: Domain;
  onComplete: (result: {
    description: string;
    milestones: { title: string; daysFromNow: number }[];
    tasks: string[];
  }) => void;
  onCancel: () => void;
}

interface ParsedResult {
  done: boolean;
  description: string;
  milestones: { title: string; daysFromNow: number }[];
  tasks: string[];
}

export function GuidedCreation({ itemType, title, domain, onComplete, onCancel }: GuidedCreationProps) {
  const { messages, isLoading, error, sendMessage, apiKeySet } = useAIMentor();
  const settings = useSettingsStore((s) => s.settings);
  const profile = useUserStore((s) => s.profile);

  const [currentAnswer, setCurrentAnswer] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [result, setResult] = useState<ParsedResult | null>(null);
  const [started, setStarted] = useState(false);

  const systemPrompt = buildMentorSystemPrompt(settings.aiDials, profile.name);

  const startFlow = useCallback(async () => {
    setStarted(true);
    const guidedPrompt = buildGuidedCreationPrompt(itemType, title, domain.name, 1, []);
    await sendMessage(guidedPrompt, systemPrompt);
  }, [itemType, title, domain.name, sendMessage, systemPrompt]);

  const submitAnswer = useCallback(async () => {
    if (!currentAnswer.trim()) return;
    const newAnswers = [...answers, currentAnswer.trim()];
    setAnswers(newAnswers);
    setCurrentAnswer('');
    const nextQ = questionNumber + 1;
    setQuestionNumber(nextQ);

    const guidedPrompt = buildGuidedCreationPrompt(itemType, title, domain.name, nextQ, newAnswers);
    const response = await sendMessage(
      `${currentAnswer.trim()}\n\n[System: ${guidedPrompt}]`,
      systemPrompt
    );

    // Try to parse a JSON result from the response
    if (response) {
      try {
        // Look for JSON in the response
        const jsonMatch = response.match(/\{[\s\S]*"done"\s*:\s*true[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]) as ParsedResult;
          if (parsed.done) {
            setResult(parsed);
          }
        }
      } catch {
        // Not a JSON response, continue conversation
      }
    }
  }, [currentAnswer, answers, questionNumber, itemType, title, domain.name, sendMessage, systemPrompt]);

  if (!apiKeySet) {
    return (
      <div className="text-center space-y-3 py-4">
        <CompassIcon size={24} className="mx-auto text-[var(--text-tertiary)]" />
        <p className="text-sm text-[var(--text-secondary)]">
          Add your Anthropic API key in Settings to use guided creation.
        </p>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    );
  }

  // Show result for review
  if (result) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-[var(--color-success)]">
          <CheckIcon size={16} />
          <span className="text-sm font-medium">The Mentor has a plan</span>
        </div>

        <Card padding="md" className="bg-[var(--bg-elevated)]">
          <h4 className="text-sm font-medium mb-1">Description</h4>
          <p className="text-sm text-[var(--text-secondary)]">{result.description}</p>
        </Card>

        {result.milestones.length > 0 && (
          <Card padding="md" className="bg-[var(--bg-elevated)]">
            <h4 className="text-sm font-medium mb-2">Suggested Milestones</h4>
            <div className="space-y-1.5">
              {result.milestones.map((ms, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />
                  {ms.title} — in {ms.daysFromNow} days
                </div>
              ))}
            </div>
          </Card>
        )}

        {result.tasks.length > 0 && (
          <Card padding="md" className="bg-[var(--bg-elevated)]">
            <h4 className="text-sm font-medium mb-2">Initial Tasks</h4>
            <div className="space-y-1.5">
              {result.tasks.map((task, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <div className="w-4 h-4 rounded-full border border-[var(--border-strong)]" />
                  {task}
                </div>
              ))}
            </div>
          </Card>
        )}

        <div className="flex gap-3 pt-2">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button
            fullWidth
            onClick={() => onComplete({
              description: result.description,
              milestones: result.milestones,
              tasks: result.tasks,
            })}
          >
            Create {itemType === 'goal' ? 'Goal' : 'Project'}
          </Button>
        </div>
      </div>
    );
  }

  // Not started yet
  if (!started) {
    return (
      <div className="text-center space-y-4 py-4">
        <CompassIcon size={28} className="mx-auto text-[var(--accent-primary)]" />
        <div>
          <p className="text-sm text-[var(--text-secondary)]">
            Let the Mentor help you think through this {itemType}.
          </p>
          <p className="text-xs text-[var(--text-tertiary)] mt-1">
            A few questions to clarify your thinking — then a suggested plan.
          </p>
        </div>
        <div className="flex gap-3 justify-center">
          <Button variant="ghost" onClick={onCancel}>Skip</Button>
          <Button onClick={startFlow}>Let's go</Button>
        </div>
      </div>
    );
  }

  // Conversation in progress
  const lastAssistantMessage = [...messages].reverse().find(m => m.role === 'assistant');

  return (
    <div className="space-y-4">
      {/* Show latest question */}
      <AnimatePresence mode="wait">
        {lastAssistantMessage && (
          <motion.div
            key={messages.length}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card padding="md" className="bg-[var(--bg-elevated)]">
              <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap">
                {lastAssistantMessage.content}
              </p>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && (
        <div className="flex gap-1.5 px-3">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-[var(--text-tertiary)]"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      )}

      {error && (
        <p className="text-xs text-[var(--color-danger)]">{error}</p>
      )}

      {!isLoading && !result && (
        <div className="flex gap-2">
          <input
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitAnswer()}
            placeholder="Your answer..."
            autoFocus
            className="flex-1 px-4 py-2.5 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)]"
          />
          <Button onClick={submitAnswer} disabled={!currentAnswer.trim()}>
            <ArrowRightIcon size={16} />
          </Button>
        </div>
      )}

      <p className="text-xs text-[var(--text-tertiary)] text-center">
        Question {questionNumber} of ~5
      </p>
    </div>
  );
}
