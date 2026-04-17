import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useDomainStore } from '../stores/domainStore';
import { useGoalStore } from '../stores/goalStore';
import { useTaskStore } from '../stores/taskStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { domainIconMap, CompassIcon, LockIcon, PlusIcon } from '../components/icons';
import type { DomainColourKey } from '../types';

const COLOUR_OPTIONS: { key: DomainColourKey; label: string }[] = [
  { key: 'family', label: 'Warm' },
  { key: 'career', label: 'Blue' },
  { key: 'finance', label: 'Green' },
  { key: 'hustle', label: 'Pink' },
  { key: 'health', label: 'Purple' },
  { key: 'hobbies', label: 'Gold' },
  { key: 'growth', label: 'Teal' },
];

export function Domains() {
  const domains = useDomainStore((s) => s.domains);
  const addDomain = useDomainStore((s) => s.addDomain);
  const goals = useGoalStore((s) => s.goals);
  const tasks = useTaskStore((s) => s.tasks);
  const navigate = useNavigate();

  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColour, setNewColour] = useState<DomainColourKey>('growth');

  const handleAddDomain = () => {
    if (!newName.trim()) return;
    addDomain(newName.trim(), newColour, 'growth');
    setNewName('');
    setNewColour('growth');
    setShowAdd(false);
  };

  return (
    <PageWrapper title="Your Domains" subtitle="The areas of your life that matter most.">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {domains.map((domain, i) => {
          const DomainIcon = domainIconMap[domain.icon] || CompassIcon;
          const colourVar = `var(--domain-${domain.colourKey})`;
          const domainGoals = goals.filter((g) => g.domainId === domain.id);
          const domainTasks = tasks.filter((t) => t.domainId === domain.id && t.status !== 'done');
          const completedTasks = tasks.filter((t) => t.domainId === domain.id && t.status === 'done').length;
          const totalTasks = tasks.filter((t) => t.domainId === domain.id).length;
          const healthPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

          return (
            <motion.div
              key={domain.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card
                hoverable
                padding="lg"
                accentColour={colourVar}
                onClick={() => navigate(domain.isVault ? '/vault' : `/domains/${domain.id}`)}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-[var(--radius-md)] flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `color-mix(in srgb, ${colourVar} 15%, transparent)` }}
                  >
                    {domain.isVault ? (
                      <LockIcon size={22} style={{ color: colourVar }} />
                    ) : (
                      <DomainIcon size={22} style={{ color: colourVar }} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-base">{domain.name}</h3>
                    <p className="text-sm text-[var(--text-tertiary)] mt-1">
                      {domain.isVault
                        ? 'PIN protected'
                        : `${domainGoals.length} goal${domainGoals.length !== 1 ? 's' : ''} · ${domainTasks.length} active task${domainTasks.length !== 1 ? 's' : ''}`}
                    </p>
                  </div>
                </div>

                {/* Health bar */}
                <div className="mt-4 h-1.5 bg-[var(--bg-primary)] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: colourVar }}
                    initial={{ width: 0 }}
                    animate={{ width: `${healthPercent}%` }}
                    transition={{ duration: 0.6, delay: i * 0.05 }}
                  />
                </div>
              </Card>
            </motion.div>
          );
        })}

        {/* Add domain card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: domains.length * 0.05 }}
        >
          <Card
            hoverable
            padding="lg"
            className="flex items-center justify-center min-h-[120px] border-dashed"
            onClick={() => setShowAdd(true)}
          >
            <div className="text-center text-[var(--text-tertiary)]">
              <PlusIcon size={24} className="mx-auto mb-2" />
              <span className="text-sm font-medium">Add domain</span>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Add domain modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Domain">
        <div className="space-y-4">
          <Input
            label="Domain name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Creative Writing"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleAddDomain()}
          />
          <div>
            <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">
              Colour
            </label>
            <div className="flex gap-2 flex-wrap">
              {COLOUR_OPTIONS.map(({ key }) => (
                <button
                  key={key}
                  onClick={() => setNewColour(key)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    newColour === key ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: `var(--domain-${key})` }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddDomain} disabled={!newName.trim()} fullWidth>
              Add Domain
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}
