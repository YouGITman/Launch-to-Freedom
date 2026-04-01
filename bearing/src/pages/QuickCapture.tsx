import { useState } from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ArrowRightIcon, InboxIcon } from '../components/icons';

export function QuickCapture() {
  const [text, setText] = useState('');

  return (
    <PageWrapper>
      <div className="max-w-2xl mx-auto space-y-8 pt-8 md:pt-16">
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
              if (e.key === 'Enter' && text.trim()) {
                // TODO: Add to inbox
                setText('');
              }
            }}
          />
          <div className="flex justify-end">
            <Button
              disabled={!text.trim()}
              icon={<ArrowRightIcon size={16} />}
              onClick={() => {
                if (text.trim()) {
                  // TODO: Add to inbox
                  setText('');
                }
              }}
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
          </div>
          <Card padding="lg" className="text-center">
            <p className="text-[var(--text-secondary)]">
              Your inbox is empty. Capture a thought above.
            </p>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
}
