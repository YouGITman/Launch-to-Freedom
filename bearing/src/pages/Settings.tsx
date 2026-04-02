import { useState } from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Slider } from '../components/ui/Slider';
import { Modal } from '../components/ui/Modal';
import { useTheme } from '../hooks/useTheme';
import { useUserStore } from '../stores/userStore';
import { useSettingsStore } from '../stores/settingsStore';
import { storageClear, storageGet, storageSet } from '../hooks/useStorage';
import { SunIcon, MoonIcon, CheckIcon } from '../components/icons';
import type { Theme } from '../types';

function exportAllData(): string {
  const data: Record<string, unknown> = {};
  try {
    const storage = localStorage;
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key) {
        try {
          data[key] = JSON.parse(storage.getItem(key) || '');
        } catch {
          data[key] = storage.getItem(key);
        }
      }
    }
  } catch { /* ignore */ }
  return JSON.stringify(data, null, 2);
}

function importData(json: string): boolean {
  try {
    const data = JSON.parse(json) as Record<string, unknown>;
    for (const [key, value] of Object.entries(data)) {
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    }
    return true;
  } catch {
    return false;
  }
}

export function Settings() {
  const { theme, setTheme } = useTheme();
  const name = useUserStore((s) => s.profile.name);
  const updateProfile = useUserStore((s) => s.updateProfile);
  const settings = useSettingsStore((s) => s.settings);
  const updateAIDials = useSettingsStore((s) => s.updateAIDials);

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const themes: { value: Theme; label: string }[] = [
    { value: 'dark', label: 'Dark' },
    { value: 'light', label: 'Light' },
    { value: 'system', label: 'System' },
  ];

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bearing-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const success = importData(reader.result as string);
        setImportStatus(success ? 'Data imported successfully. Reload the page to see changes.' : 'Failed to import data. Check the file format.');
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleClear = () => {
    storageClear();
    setShowClearConfirm(false);
    window.location.reload();
  };

  return (
    <PageWrapper title="Settings" subtitle="Make Bearing yours.">
      <div className="space-y-8 max-w-2xl">
        {/* Profile */}
        <Card padding="lg">
          <h3 className="font-semibold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Profile
          </h3>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[var(--accent-primary)] flex items-center justify-center text-xl font-semibold text-[var(--text-inverse)]">
              {name ? name.charAt(0).toUpperCase() : '?'}
            </div>
            <div className="flex-1">
              <input
                value={name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                className="w-full bg-transparent border-b border-[var(--border-default)] pb-1 text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)] transition-colors"
                placeholder="Your name"
              />
            </div>
          </div>
        </Card>

        {/* AI API Key */}
        <Card padding="lg">
          <h3 className="font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>
            AI Mentor
          </h3>
          <p className="text-sm text-[var(--text-tertiary)] mb-4">
            Connect your Anthropic API key to enable the AI Mentor. Your key is stored locally.
          </p>
          {storageGet<string>('ai:apiKey', '') ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-[var(--color-success)]">
                <CheckIcon size={14} />
                <span className="text-sm">API key set</span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  storageSet('ai:apiKey', '');
                  window.location.reload();
                }}
              >
                Remove
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                type="password"
                placeholder="sk-ant-..."
                className="flex-1 px-3 py-2 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const val = (e.target as HTMLInputElement).value.trim();
                    if (val) {
                      storageSet('ai:apiKey', val);
                      window.location.reload();
                    }
                  }
                }}
              />
              <Button size="sm" onClick={(e) => {
                const input = (e.target as HTMLElement).previousElementSibling as HTMLInputElement;
                if (input?.value?.trim()) {
                  storageSet('ai:apiKey', input.value.trim());
                  window.location.reload();
                }
              }}>
                Save
              </Button>
            </div>
          )}
        </Card>

        {/* Theme */}
        <Card padding="lg">
          <h3 className="font-semibold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Appearance
          </h3>
          <div className="flex gap-2">
            {themes.map((t) => (
              <button
                key={t.value}
                onClick={() => setTheme(t.value)}
                className={`
                  flex-1 flex items-center justify-center gap-2 py-3 rounded-[var(--radius-md)] border transition-colors
                  ${theme === t.value
                    ? 'bg-[var(--accent-primary-muted)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }
                `}
              >
                {t.value === 'dark' && <MoonIcon size={16} />}
                {t.value === 'light' && <SunIcon size={16} />}
                <span className="text-sm font-medium">{t.label}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* AI Mentor Dials */}
        <Card padding="lg">
          <h3 className="font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>
            AI Mentor Personality
          </h3>
          <p className="text-sm text-[var(--text-tertiary)] mb-6">
            Tune how your AI mentor communicates with you.
          </p>
          <div className="space-y-6">
            <Slider
              label="Challenge Level"
              leftLabel="Gentle"
              rightLabel="Tough love"
              value={settings.aiDials.challengeLevel}
              onChange={(v) => updateAIDials({ challengeLevel: v })}
              description="Controls how directly the Mentor challenges your plans."
            />
            <Slider
              label="Suggestion Style"
              leftLabel="Conservative"
              rightLabel="Creative"
              value={settings.aiDials.suggestionStyle}
              onChange={(v) => updateAIDials({ suggestionStyle: v })}
              description="Whether suggestions lean proven or experimental."
            />
            <Slider
              label="Communication"
              leftLabel="Brief"
              rightLabel="Detailed"
              value={settings.aiDials.communication}
              onChange={(v) => updateAIDials({ communication: v })}
              description="How much explanation accompanies each suggestion."
            />
            <Slider
              label="Proactivity"
              leftLabel="Only when asked"
              rightLabel="Anticipate"
              value={settings.aiDials.proactivity}
              onChange={(v) => updateAIDials({ proactivity: v })}
              description="How often the Mentor offers unsolicited input."
            />
            <Slider
              label="Motivation Tone"
              leftLabel="Calm"
              rightLabel="Energising"
              value={settings.aiDials.motivationTone}
              onChange={(v) => updateAIDials({ motivationTone: v })}
              description="The energy level of encouragement and nudges."
            />
          </div>
        </Card>

        {/* Data Management */}
        <Card padding="lg">
          <h3 className="font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>
            Data Management
          </h3>
          <p className="text-xs text-[var(--text-tertiary)] mb-4">
            All data is stored locally in your browser. Export regularly to back up.
          </p>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" size="sm" onClick={handleExport}>
                Export Data
              </Button>
              <Button variant="secondary" size="sm" onClick={handleImport}>
                Import Data
              </Button>
            </div>

            {importStatus && (
              <p className={`text-sm ${importStatus.includes('success') ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
                {importStatus}
              </p>
            )}

            <p className="text-xs text-[var(--text-tertiary)]" style={{ fontFamily: 'var(--font-mono)' }}>
              Storage used: ~{(() => {
                let total = 0;
                try {
                  for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key) total += (localStorage.getItem(key) || '').length;
                  }
                } catch { /* ignore */ }
                return total < 1024 ? `${total} B` : total < 1048576 ? `${(total / 1024).toFixed(1)} KB` : `${(total / 1048576).toFixed(1)} MB`;
              })()}
            </p>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <Button variant="danger" size="sm" onClick={() => setShowClearConfirm(true)}>
                Clear All Data
              </Button>
              <p className="text-xs text-[var(--text-tertiary)] mt-2">
                This will permanently delete all your data including domains, goals, tasks, and settings.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Clear data confirmation */}
      <Modal open={showClearConfirm} onClose={() => setShowClearConfirm(false)} title="Clear All Data?">
        <div className="space-y-4">
          <p className="text-[var(--text-secondary)]">
            This will permanently delete all your data. This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setShowClearConfirm(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleClear} fullWidth>
              Delete Everything
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}
