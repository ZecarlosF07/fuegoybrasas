import { StaffNavigation } from "./staff-navigation";
import { BrandMark } from "@/components/brand/brand-mark";
import { SignOut } from "@/features/identity/components/sign-out";
import type { PrivateShellProps } from "@/features/staff/types/presentation";

export function PrivateShell({ access, children }: PrivateShellProps) {
  return <div className="min-h-dvh">
    <header className="bg-brand-action text-brand-surface"><div className="mx-auto flex max-w-content items-center justify-between gap-2 px-3 py-2 md:py-4 md:px-6 lg:px-8">
      <BrandMark href="/personal" subtitle={access.role === "manager" ? "Responsable" : "Atención"} />
      <SignOut variant="inverse" />
    </div>
    </header>
    <div className="mx-auto grid max-w-content items-start gap-3 px-3 py-3 md:py-6 md:px-6 lg:grid-cols-[216px_minmax(0,1fr)] lg:gap-8 lg:px-8">
      <div className="sticky top-0 z-20 min-w-0 max-h-[80dvh] overflow-y-auto bg-brand-surface lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto"><StaffNavigation manager={access.role === "manager"} /></div>
      <main id="contenido" tabIndex={-1} className="min-w-0 focus:outline-none">{children}</main>
    </div>
  </div>;
}
