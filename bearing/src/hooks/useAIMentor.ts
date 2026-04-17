import { useState, useCallback, useRef } from 'react';
import { useSettingsStore } from '../stores/settingsStore';
import { useUserStore } from '../stores/userStore';
import { useDomainStore } from '../stores/domainStore';
import { useGoalStore } from '../stores/goalStore';
import { useTaskStore } from '../stores/taskStore';
import { useProjectStore } from '../stores/projectStore';
import { buildMentorSystemPrompt } from '../utils/mentorPrompts';
import { storageGet, storageSet } from './useStorage';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface UseAIMentorReturn {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (userMessage: string, systemOverride?: string) => Promise<string | null>;
  clearMessages: () => void;
  apiKeySet: boolean;
  setApiKey: (key: string) => void;
}

const API_KEY_STORAGE = 'ai:apiKey';

export function useAIMentor(): UseAIMentorReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const settings = useSettingsStore((s) => s.settings);
  const profile = useUserStore((s) => s.profile);
  const domains = useDomainStore((s) => s.domains);
  const goals = useGoalStore((s) => s.goals);
  const tasks = useTaskStore((s) => s.tasks);
  const projects = useProjectStore((s) => s.projects);

  const apiKey = storageGet<string>(API_KEY_STORAGE, '');
  const apiKeySet = apiKey.length > 0;

  const setApiKey = useCallback((key: string) => {
    storageSet(API_KEY_STORAGE, key);
  }, []);

  const sendMessage = useCallback(
    async (userMessage: string, systemOverride?: string): Promise<string | null> => {
      const key = storageGet<string>(API_KEY_STORAGE, '');
      if (!key) {
        setError('API key not set. Go to Settings to add your Anthropic API key.');
        return null;
      }

      const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
      setMessages(newMessages);
      setIsLoading(true);
      setError(null);

      // Build system prompt
      const systemPrompt =
        systemOverride ||
        buildMentorSystemPrompt(settings.aiDials, profile.name, {
          domains,
          goals,
          tasks,
          projects,
        });

      // Cancel any in-flight request
      if (abortRef.current) abortRef.current.abort();
      abortRef.current = new AbortController();

      try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': key,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 1024,
            system: systemPrompt,
            messages: newMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
          signal: abortRef.current.signal,
        });

        if (!response.ok) {
          const errBody = await response.text();
          throw new Error(`API error (${response.status}): ${errBody.slice(0, 200)}`);
        }

        const data = await response.json();
        const assistantMessage =
          data.content?.[0]?.text || 'I had trouble forming a response. Could you try again?';

        const updatedMessages: Message[] = [
          ...newMessages,
          { role: 'assistant', content: assistantMessage },
        ];
        setMessages(updatedMessages);
        setIsLoading(false);
        return assistantMessage;
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setIsLoading(false);
          return null;
        }
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setError(msg);
        setIsLoading(false);
        return null;
      }
    },
    [messages, settings.aiDials, profile.name, domains, goals, tasks, projects]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    apiKeySet,
    setApiKey,
  };
}
