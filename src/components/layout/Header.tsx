'use client';

interface HeaderProps {
  totalCards: number;
}

export default function Header({ totalCards }: HeaderProps) {
  return (
    <header className="relative px-6 py-4">
      {/* Amber accent line at top */}
      <div
        className="absolute top-0 left-6 right-6 h-px"
        style={{
          background: 'linear-gradient(90deg, var(--color-amber) 0%, transparent 60%)',
          opacity: 0.3,
        }}
      />

      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <h1
            className="text-lg font-bold tracking-tight font-[family-name:var(--font-display)]"
            style={{ color: 'var(--color-text-primary)' }}
          >
            MannyUp
            <span
              className="ml-1.5 font-normal"
              style={{ color: 'var(--color-amber)' }}
            >
              PM
            </span>
          </h1>
          <span
            className="text-[10px] tracking-widest uppercase"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            v1.0
          </span>
          <span
            className="text-[10px] tabular-nums"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            &middot; {totalCards} {totalCards === 1 ? 'card' : 'cards'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span
            className="text-[11px] tracking-wide hidden sm:block"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            local-first &middot; no cloud &middot; your data
          </span>
          {/* Status dot — alive indicator */}
          <div className="flex items-center gap-1.5">
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: 'var(--color-amber)',
                animation: 'pulseGlow 3s ease-in-out infinite',
              }}
            />
            <span
              className="text-[10px] uppercase tracking-widest"
              style={{ color: 'var(--color-text-tertiary)' }}
            >
              local
            </span>
          </div>
        </div>
      </div>

      {/* Bottom border */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'var(--color-border)' }}
      />
    </header>
  );
}
