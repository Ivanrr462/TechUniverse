import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only z-[60] rounded-control bg-card px-4 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Saltar al contenido
      </a>
      <Navbar />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}

/**
 * Cabecera de página. `eyebrow` se mantiene por compatibilidad, pero ya no se pinta:
 * el título nombra la página por sí solo (DESIGN.md §2).
 */
export function PageHeader({
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div>
      <h1 className="text-h1">{title}</h1>
      {description && <p className="mt-3 max-w-2xl text-lead text-muted">{description}</p>}
    </div>
  );
}
