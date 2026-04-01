interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  leftLabel?: string;
  rightLabel?: string;
  description?: string;
  label?: string;
}

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  leftLabel,
  rightLabel,
  description,
  label,
}: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <span className="text-sm font-medium text-[var(--text-primary)]">
          {label}
        </span>
      )}
      <div className="flex items-center gap-3">
        {leftLabel && (
          <span className="text-xs text-[var(--text-tertiary)] w-24 text-right flex-shrink-0">
            {leftLabel}
          </span>
        )}
        <div className="relative flex-1 h-10 flex items-center">
          <div className="absolute inset-x-0 h-1.5 bg-[var(--bg-elevated)] rounded-full">
            <div
              className="h-full bg-[var(--accent-primary)] rounded-full transition-all duration-100"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="absolute inset-x-0 w-full h-10 opacity-0 cursor-pointer"
          />
          <div
            className="absolute w-4 h-4 bg-[var(--accent-primary)] rounded-full shadow-[var(--shadow-sm)] pointer-events-none transition-all duration-100"
            style={{ left: `calc(${percentage}% - 8px)` }}
          />
        </div>
        {rightLabel && (
          <span className="text-xs text-[var(--text-tertiary)] w-24 flex-shrink-0">
            {rightLabel}
          </span>
        )}
      </div>
      {description && (
        <span className="text-xs text-[var(--text-tertiary)] mt-0.5">
          {description}
        </span>
      )}
    </div>
  );
}
