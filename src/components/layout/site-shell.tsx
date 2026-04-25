import type { ReactNode } from "react";

import SiteFooter from "@/components/footer/site-footer";
import SiteHeader from "@/components/headers/site-header";
import { SiteApiKeyProvider } from "@/components/site-api-key/site-api-key-provider";

type SiteShellProps = {
  children: ReactNode;
};

export default function SiteShell({ children }: SiteShellProps) {
  return (
    <SiteApiKeyProvider>
      <div className="min-h-screen bg-green-100 text-white">
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </div>
    </SiteApiKeyProvider>
  );
}
