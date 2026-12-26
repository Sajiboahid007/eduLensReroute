import type { ReactNode } from 'react';

interface CardProps {
  title: string;
  children: ReactNode;
  aside?: ReactNode;
  /** Anchor id, so the sidebar can link to this card. */
  id?: string;
}

export function Card({ title, children, aside, id }: CardProps) {
  return (
    <section
      id={id}
      tabIndex={id !== undefined ? -1 : undefined}
      className="scroll-mt-28 rounded-2xl lg:scroll-mt-4 focus:outline-none border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
