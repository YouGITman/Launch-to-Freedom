import { PageWrapper } from '../components/layout/PageWrapper';
import { useDomainStore } from '../stores/domainStore';
import { Card } from '../components/ui/Card';
import { domainIconMap, CompassIcon, LockIcon, PlusIcon } from '../components/icons';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export function Domains() {
  const domains = useDomainStore((s) => s.domains);
  const navigate = useNavigate();

  return (
    <PageWrapper title="Your Domains" subtitle="The areas of your life that matter most.">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {domains.map((domain, i) => {
          const DomainIcon = domainIconMap[domain.icon] || CompassIcon;
          const colourVar = `var(--domain-${domain.colourKey})`;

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
                className="relative"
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
                      {domain.isVault ? 'PIN protected' : '0 active goals'}
                    </p>
                  </div>
                </div>

                {/* Health indicator placeholder */}
                <div className="mt-4 h-1.5 bg-[var(--bg-primary)] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full opacity-60"
                    style={{ width: '0%', backgroundColor: colourVar }}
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
            className="flex items-center justify-center min-h-[120px] border-dashed cursor-pointer"
          >
            <div className="text-center text-[var(--text-tertiary)]">
              <PlusIcon size={24} className="mx-auto mb-2" />
              <span className="text-sm font-medium">Add domain</span>
            </div>
          </Card>
        </motion.div>
      </div>
    </PageWrapper>
  );
}
