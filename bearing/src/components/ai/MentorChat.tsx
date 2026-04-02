import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAIMentor } from '../../hooks/useAIMentor';
import { Button } from '../ui/Button';
import { ArrowRightIcon, XIcon, CompassIcon } from '../icons';

interface MentorChatProps {
  open: boolean;
  onClose: () => void;
  initialPrompt?: string;
  systemOverride?: string;
  title?: string;
}

export function MentorChat({ open, onClose, initialPrompt, systemOverride, title }: MentorChatProps) {
  const { messages, isLoading, error, sendMessage, clearMessages, apiKeySet, setApiKey } = useAIMentor();
  const [input, setInput] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sentInitial = useRef(false);

  useEffect(() => {
    if (open && initialPrompt && !sentInitial.current && apiKeySet) {
      sentInitial.current = true;
      sendMessage(initialPrompt, systemOverride);
    }
  }, [open, initialPrompt, apiKeySet, sendMessage, systemOverride]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!open) {
      sentInitial.current = false;
      clearMessages();
    }
  }, [open, clearMessages]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage(input.trim(), systemOverride);
    setInput('');
  };

  const handleSetKey = () => {
    if (apiKeyInput.trim()) {
      setApiKey(apiKeyInput.trim());
      setApiKeyInput('');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-black/60 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-t-[var(--radius-xl)] md:rounded-[var(--radius-xl)] shadow-[var(--shadow-lg)] w-full md:max-w-lg h-[80vh] md:h-[70vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[var(--accent-primary-muted)] flex items-center justify-center">
                  <CompassIcon size={16} className="text-[var(--accent-primary)]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">{title || 'Mentor'}</h3>
                  <p className="text-xs text-[var(--text-tertiary)]">
                    {isLoading ? 'Thinking...' : 'Your AI advisor'}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
              >
                <XIcon size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {!apiKeySet ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                  <CompassIcon size={32} className="text-[var(--text-tertiary)]" />
                  <div>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Enter your Anthropic API key to enable the Mentor.
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-1">
                      Your key is stored locally and never sent to any server except Anthropic's API.
                    </p>
                  </div>
                  <div className="w-full max-w-xs space-y-2">
                    <input
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder="sk-ant-..."
                      className="w-full px-3 py-2 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)]"
                      onKeyDown={(e) => e.key === 'Enter' && handleSetKey()}
                    />
                    <Button size="sm" fullWidth onClick={handleSetKey} disabled={!apiKeyInput.trim()}>
                      Save Key
                    </Button>
                  </div>
                </div>
              ) : messages.length === 0 && !isLoading ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <CompassIcon size={32} className="text-[var(--text-tertiary)]" />
                  <p className="text-sm text-[var(--text-tertiary)] mt-3">
                    Ask the Mentor anything about your goals, plans, or priorities.
                  </p>
                </div>
              ) : (
                <>
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] px-4 py-3 rounded-[var(--radius-lg)] text-sm leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-[var(--accent-primary)] text-[var(--text-inverse)] rounded-br-[var(--radius-sm)]'
                            : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-bl-[var(--radius-sm)]'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </motion.div>
                  ))}
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-start"
                    >
                      <div className="bg-[var(--bg-elevated)] px-4 py-3 rounded-[var(--radius-lg)] rounded-bl-[var(--radius-sm)]">
                        <div className="flex gap-1.5">
                          {[0, 1, 2].map((i) => (
                            <motion.div
                              key={i}
                              className="w-2 h-2 rounded-full bg-[var(--text-tertiary)]"
                              animate={{ opacity: [0.3, 1, 0.3] }}
                              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                            />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                  {error && (
                    <div className="text-xs text-[var(--color-danger)] bg-[var(--color-danger)]/10 px-3 py-2 rounded-[var(--radius-md)]">
                      {error}
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input */}
            {apiKeySet && (
              <div className="px-4 py-3 border-t border-[var(--border-subtle)]">
                <div className="flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    placeholder="Ask the Mentor..."
                    disabled={isLoading}
                    className="flex-1 px-4 py-2.5 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)] disabled:opacity-50"
                  />
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    className="px-4 py-2.5 rounded-[var(--radius-md)] bg-[var(--accent-primary)] text-[var(--text-inverse)] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ArrowRightIcon size={16} />
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
