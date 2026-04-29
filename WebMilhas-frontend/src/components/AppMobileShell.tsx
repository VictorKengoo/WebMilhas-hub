import { ReactNode } from "react";

/**
 * Moldura estilo app: largura de celular, cantos arredondados no desktop.
 * No telefone ocupa a tela inteira — parece app, não site largo.
 */
export function AppMobileShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="min-h-dvh min-h-[100svh] w-full flex justify-center bg-muted/80 dark:bg-zinc-950 md:py-3 md:px-2"
      style={{ minHeight: "100dvh" }}
    >
      <div
        className="w-full max-w-[430px] min-h-dvh min-h-[100svh] bg-background flex flex-col shadow-none md:shadow-2xl md:rounded-[2rem] md:min-h-[min(100dvh-24px,900px)] md:max-h-[min(100dvh-24px,900px)] md:overflow-hidden md:ring-1 md:ring-border relative"
        data-app-shell
      >
        {children}
      </div>
    </div>
  );
}
