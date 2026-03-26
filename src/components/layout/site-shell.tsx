import type { ReactNode } from "react";

import SiteFooter from "@/components/footer/site-footer";
import SiteHeader from "@/components/headers/site-header";

type SiteShellProps = {
  children: ReactNode;
};

export default function SiteShell({ children }: SiteShellProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f7f7f7,_#e9eef5_45%,_#ffffff_100%)] text-zinc-950">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
