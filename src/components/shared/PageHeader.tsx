import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  children?: ReactNode;
}

export default function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="px-5 pt-5 pb-3">
      <h1 className="text-[28px] leading-tight font-extrabold tracking-tight text-text">{title}</h1>
      {children}
    </header>
  );
}
