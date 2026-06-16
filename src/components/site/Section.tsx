import type { ReactNode } from "react";

export function Section({
  id,
  eyebrow,
  title,
  description,
  children,
  className = "",
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 ${className}`}>
      {(eyebrow || title || description) && (
        <header className="mb-10 max-w-2xl">
          {eyebrow && (
            <div className="mb-3 text-xs font-medium uppercase tracking-wider text-primary">
              {eyebrow}
            </div>
          )}
          {title && <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>}
          {description && <p className="mt-3 text-base text-muted-foreground">{description}</p>}
        </header>
      )}
      {children}
    </section>
  );
}
