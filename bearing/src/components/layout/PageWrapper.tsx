import { motion } from 'framer-motion';

interface PageWrapperProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  className?: string;
}

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export function PageWrapper({ children, title, subtitle, className = '' }: PageWrapperProps) {
  return (
    <motion.main
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`
        flex-1 overflow-y-auto pb-24 md:pb-8
        px-4 md:px-8 lg:px-12 py-6 md:py-8
        max-w-[1200px] mx-auto w-full
        ${className}
      `}
    >
      {(title || subtitle) && (
        <div className="mb-8">
          {title && (
            <h1
              className="text-3xl md:text-4xl font-semibold tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="mt-2 text-[var(--text-secondary)] text-lg">
              {subtitle}
            </p>
          )}
        </div>
      )}
      {children}
    </motion.main>
  );
}
