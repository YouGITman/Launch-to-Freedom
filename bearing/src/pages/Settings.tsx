import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Slider } from '../components/ui/Slider';
import { useTheme } from '../hooks/useTheme';
import { useUserStore } from '../stores/userStore';
import { useSettingsStore } from '../stores/settingsStore';
import { SunIcon, MoonIcon } from '../components/icons';
import type { Theme } from '../types';

export function Settings() {
  const { theme, setTheme } = useTheme();
  const name = useUserStore((s) => s.profile.name);
  const updateProfile = useUserStore((s) => s.updateProfile);
  const settings = useSettingsStore((s) => s.settings);
  const updateAIDials = useSettingsStore((s) => s.updateAIDials);

  const themes: { value: Theme; label: string }[] = [
    { value: 'dark', label: 'Dark' },
    { value: 'light', label: 'Light' },
    { value: 'system', label: 'System' },
  ];

  return (
    <PageWrapper title="Settings" subtitle="Make Bearing yours.">
      <div className="space-y-8 max-w-2xl">
        {/* Profile */}
        <Card padding="lg">
          <h3 className="font-semibold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Profile
          </h3>
          <div className="flex items-center gap-4 mb-4">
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
          <h3 className="font-semibold mb-6" style={{ fontFamily: 'var(--font-display)' }}>
            AI Mentor Personality
          </h3>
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
          <h3 className="font-semibold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Data
          </h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" size="sm">
              Export Data
            </Button>
            <Button variant="secondary" size="sm">
              Import Data
            </Button>
            <Button variant="danger" size="sm">
              Clear All Data
            </Button>
          </div>
        </Card>
      </div>
    </PageWrapper>
  );
}
