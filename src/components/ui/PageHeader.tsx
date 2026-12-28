import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  glyph?: ReactNode;
  accent?: 'tangerine' | 'olive' | 'rose' | 'forest';
  children?: ReactNode;
}

const accentClasses: Record<NonNullable<PageHeaderProps['accent']>, string> = {
  tangerine: 'bg-[#FCE7CA] border-tangerine/40',
  olive: 'bg-[#E8ECDD] border-olive/40',
  rose: 'bg-[#F7E4DF] border-rose/50',
  forest: 'bg-[#DFE8DD] border-forest/35',
};

export function PageHeader({ eyebrow, title, subtitle, glyph, accent = 'tangerine', children }: PageHeaderProps) {
  return (
    <header className="mb-6 sm:mb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5 sm:gap-4">
          {glyph && (
            <div
              className={`mt-0.5 flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.3rem] border-2 shadow-soft sm:h-16 sm:w-16 ${accentClasses[accent]}`}
              aria-hidden="true"
            >
              {glyph}
            </div>
          )}
          <div className="min-w-0">
            {eyebrow && <p className="font-hand text-xl leading-none text-burnt sm:text-2xl">{eyebrow}</p>}
            <h1 className="mt-1 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              {title}
            </h1>
          </div>
        </div>
        {children && <div className="flex flex-wrap items-center gap-2 sm:justify-end">{children}</div>}
      </div>
      {subtitle && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-brown sm:text-base">{subtitle}</p>}
    </header>
  );
}
