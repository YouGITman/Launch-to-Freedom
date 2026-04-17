import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CompassIcon, CheckIcon, PlusIcon, XIcon } from '../components/icons';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Slider } from '../components/ui/Slider';
import { useUserStore } from '../stores/userStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useDomainStore, createDefaultDomains } from '../stores/domainStore';
import { domainIconMap } from '../components/icons';
import type { OnboardingStep, Domain, DomainColourKey } from '../types';

const STEPS: OnboardingStep[] = ['welcome', 'name', 'domains', 'ai-dials', 'vault-pin', 'ready'];

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
  }),
};

export function Onboarding() {
  const navigate = useNavigate();
  const updateProfile = useUserStore((s) => s.updateProfile);
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);
  const settings = useSettingsStore((s) => s.settings);
  const updateAIDials = useSettingsStore((s) => s.updateAIDials);
  const setDomains = useDomainStore((s) => s.setDomains);

  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [name, setName] = useState('');
  const [domains, setLocalDomains] = useState<Domain[]>(() => createDefaultDomains());
  const [enabledDomains, setEnabledDomains] = useState<Set<string>>(
    () => new Set(createDefaultDomains().map((d) => d.id))
  );
  const [vaultPin, setVaultPin] = useState('');
  const [newDomainName, setNewDomainName] = useState('');
  const [showAddDomain, setShowAddDomain] = useState(false);

  const step = STEPS[stepIndex];

  useEffect(() => {
    // Initialise domains on mount
    const initial = createDefaultDomains();
    setLocalDomains(initial);
    setEnabledDomains(new Set(initial.map((d) => d.id)));
  }, []);

  const goNext = () => {
    if (stepIndex < STEPS.length - 1) {
      setDirection(1);
      setStepIndex(stepIndex + 1);
    }
  };

  const goBack = () => {
    if (stepIndex > 0) {
      setDirection(-1);
      setStepIndex(stepIndex - 1);
    }
  };

  const toggleDomain = (id: string) => {
    setEnabledDomains((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addCustomDomain = () => {
    if (!newDomainName.trim()) return;
    const colourKeys: DomainColourKey[] = ['family', 'career', 'finance', 'hustle', 'health', 'hobbies', 'growth'];
    const colourKey = colourKeys[domains.length % colourKeys.length];
    const newDomain: Domain = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      name: newDomainName.trim(),
      colourKey,
      icon: 'growth',
      order: domains.length,
      description: '',
      isVault: false,
      createdAt: new Date().toISOString(),
    };
    setLocalDomains([...domains, newDomain]);
    setEnabledDomains((prev) => new Set([...prev, newDomain.id]));
    setNewDomainName('');
    setShowAddDomain(false);
  };

  const handleFinish = () => {
    updateProfile({ name });
    const finalDomains = domains.filter((d) => enabledDomains.has(d.id));
    setDomains(finalDomains);
    if (vaultPin) {
      // Simple hash for PIN — store via crypto.subtle in production
      const encoder = new TextEncoder();
      crypto.subtle.digest('SHA-256', encoder.encode(vaultPin)).then((hash) => {
        const hashArray = Array.from(new Uint8Array(hash));
        const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
        try {
          localStorage.setItem('vault:pin', JSON.stringify(hashHex));
        } catch { /* ignore */ }
      });
    }
    completeOnboarding();
    navigate('/');
  };

  const canProceed = () => {
    switch (step) {
      case 'name': return name.trim().length > 0;
      case 'domains': return enabledDomains.size > 0;
      default: return true;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            {/* Step: Welcome */}
            {step === 'welcome' && (
              <div className="text-center space-y-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-[var(--accent-primary-muted)]"
                >
                  <CompassIcon size={48} className="text-[var(--accent-primary)]" />
                </motion.div>
                <div className="space-y-3">
                  <h1
                    className="text-4xl md:text-5xl font-semibold tracking-tight"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Welcome to Bearing
                  </h1>
                  <p className="text-lg text-[var(--text-secondary)] max-w-md mx-auto">
                    Let's find your direction.
                  </p>
                </div>
                <Button onClick={goNext} size="lg">
                  Get Started
                </Button>
              </div>
            )}

            {/* Step: Name */}
            {step === 'name' && (
              <div className="space-y-8">
                <div className="text-center space-y-2">
                  <h2
                    className="text-3xl font-semibold"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    What should we call you?
                  </h2>
                  <p className="text-[var(--text-secondary)]">
                    Just your first name is fine.
                  </p>
                </div>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && canProceed() && goNext()}
                />
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={goBack}>
                    Back
                  </Button>
                  <Button onClick={goNext} disabled={!canProceed()} fullWidth>
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {/* Step: Domains */}
            {step === 'domains' && (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <h2
                    className="text-3xl font-semibold"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Your life domains
                  </h2>
                  <p className="text-[var(--text-secondary)]">
                    Toggle the areas of life you want to track. You can always change these later.
                  </p>
                </div>

                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                  {domains.map((domain) => {
                    const DomainIcon = domainIconMap[domain.icon] || CompassIcon;
                    const enabled = enabledDomains.has(domain.id);
                    const colourVar = `var(--domain-${domain.colourKey})`;
                    return (
                      <button
                        key={domain.id}
                        onClick={() => toggleDomain(domain.id)}
                        className={`
                          w-full flex items-center gap-4 p-4 rounded-[var(--radius-md)] border transition-all duration-200
                          ${enabled
                            ? 'bg-[var(--bg-elevated)] border-[var(--border-default)]'
                            : 'bg-transparent border-[var(--border-subtle)] opacity-50'
                          }
                        `}
                      >
                        <div
                          className="w-10 h-10 rounded-[var(--radius-md)] flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: `color-mix(in srgb, ${colourVar} 15%, transparent)` }}
                        >
                          <DomainIcon size={20} style={{ color: colourVar }} />
                        </div>
                        <span className="flex-1 text-left font-medium text-sm">
                          {domain.name}
                        </span>
                        <div
                          className={`
                            w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                            ${enabled
                              ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]'
                              : 'border-[var(--border-default)]'
                            }
                          `}
                        >
                          {enabled && <CheckIcon size={14} className="text-[var(--text-inverse)]" />}
                        </div>
                      </button>
                    );
                  })}

                  {/* Add custom domain */}
                  {showAddDomain ? (
                    <div className="flex gap-2 p-2">
                      <Input
                        value={newDomainName}
                        onChange={(e) => setNewDomainName(e.target.value)}
                        placeholder="Domain name"
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && addCustomDomain()}
                      />
                      <Button size="sm" onClick={addCustomDomain}>
                        Add
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setShowAddDomain(false)}>
                        <XIcon size={16} />
                      </Button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowAddDomain(true)}
                      className="w-full flex items-center gap-4 p-4 rounded-[var(--radius-md)] border border-dashed border-[var(--border-default)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:border-[var(--border-strong)] transition-colors"
                    >
                      <PlusIcon size={20} />
                      <span className="text-sm font-medium">Add custom domain</span>
                    </button>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button variant="ghost" onClick={goBack}>
                    Back
                  </Button>
                  <Button onClick={goNext} disabled={!canProceed()} fullWidth>
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {/* Step: AI Dials */}
            {step === 'ai-dials' && (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <h2
                    className="text-3xl font-semibold"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Meet your Mentor
                  </h2>
                  <p className="text-[var(--text-secondary)]">
                    Bearing includes an AI mentor that helps you think clearly about your goals.
                    Tune how it speaks to you.
                  </p>
                </div>

                <div className="space-y-6">
                  <Slider
                    label="Challenge Level"
                    leftLabel="Gentle"
                    rightLabel="Tough love"
                    value={settings.aiDials.challengeLevel}
                    onChange={(v) => updateAIDials({ challengeLevel: v })}
                    description="Controls how directly the Mentor challenges your plans and assumptions."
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

                <div className="flex gap-3">
                  <Button variant="ghost" onClick={goBack}>
                    Back
                  </Button>
                  <Button onClick={goNext} fullWidth>
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {/* Step: Vault PIN */}
            {step === 'vault-pin' && (
              <div className="space-y-8">
                <div className="text-center space-y-2">
                  <h2
                    className="text-3xl font-semibold"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Your private vault
                  </h2>
                  <p className="text-[var(--text-secondary)]">
                    Some goals are just for you. Set a PIN to protect your vault, or skip for now.
                  </p>
                </div>

                <div className="flex justify-center">
                  <div className="flex gap-3">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`
                          w-14 h-14 rounded-[var(--radius-md)] border-2 flex items-center justify-center text-2xl font-mono
                          ${vaultPin.length > i
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-muted)]'
                            : 'border-[var(--border-default)]'
                          }
                        `}
                      >
                        {vaultPin[i] ? (
                          <span className="text-[var(--accent-primary)]">&bull;</span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Number pad */}
                <div className="grid grid-cols-3 gap-2 max-w-[280px] mx-auto">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, 'del'].map((key, i) => {
                    if (key === null) return <div key={i} />;
                    return (
                      <button
                        key={i}
                        onClick={() => {
                          if (key === 'del') {
                            setVaultPin(vaultPin.slice(0, -1));
                          } else if (vaultPin.length < 4) {
                            setVaultPin(vaultPin + key);
                          }
                        }}
                        className="h-14 rounded-[var(--radius-md)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium text-lg hover:bg-[var(--bg-hover)] transition-colors"
                      >
                        {key === 'del' ? (
                          <span className="text-sm text-[var(--text-tertiary)]">Delete</span>
                        ) : (
                          key
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-3">
                  <Button variant="ghost" onClick={goBack}>
                    Back
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setVaultPin('');
                      goNext();
                    }}
                  >
                    Skip
                  </Button>
                  <Button
                    onClick={goNext}
                    disabled={vaultPin.length < 4}
                    fullWidth
                  >
                    Set PIN
                  </Button>
                </div>
              </div>
            )}

            {/* Step: Ready */}
            {step === 'ready' && (
              <div className="text-center space-y-8">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                  className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-[var(--accent-primary-muted)]"
                >
                  <CompassIcon size={48} className="text-[var(--accent-primary)]" />
                </motion.div>
                <div className="space-y-3">
                  <h2
                    className="text-3xl md:text-4xl font-semibold"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Your compass is set
                  </h2>
                  <p className="text-lg text-[var(--text-secondary)]">
                    {name ? `${name}, let's` : "Let's"} begin.
                  </p>
                </div>
                <Button onClick={handleFinish} size="lg">
                  Find My Direction
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
