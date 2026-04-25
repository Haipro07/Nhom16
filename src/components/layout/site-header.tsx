import { Popover, Transition } from "@headlessui/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next/pages";
import { Fragment } from "react";
import { normalizePromptLabel } from "@/lib/normalize-prompt-label";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";

export default function SiteHeader() {
  const { t, i18n } = useTranslation("common");
  const router = useRouter();
  const locale = normalizeLocale(i18n.language);

  const navItems = [
    { href: "/", label: t("header.nav.home"), isLink: true },
    { label: t("header.nav.aiTools"), isLink: false },
    { href: "/ai-speech", label: t("header.nav.speech"), isLink: true },
    {
      href: "/ai-gen-prompt",
      label: normalizePromptLabel(t("header.nav.prompt")),
      isLink: true,
    },
    { href: "/tool-developer", label: t("header.nav.developer"), isLink: true },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-orange-200/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-20 w-full max-w-352 items-center justify-between px-4 sm:px-6"> {/* Đã thay đổi max-w-[88rem] thành max-w-352 */}
        <div className="flex items-center gap-3">
          <Popover className="relative lg:hidden">
            <Popover.Button className="inline-flex items-center justify-center rounded-xl p-2 text-zinc-200 transition-colors hover:bg-zinc-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="h-6 w-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </Popover.Button>
            <Transition
              as={Fragment}
              enter="transition ease-out duration-200"
              enterFrom="opacity-0 -translate-y-1"
              enterTo="opacity-100 translate-y-0"
              leave="transition ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 -translate-y-1"
            >
              <Popover.Panel
                className="absolute left-0 top-full z-10 mt-3 w-screen max-w-xs"
                style={{
                  transform: "translateX(max(-1.5rem, calc(50% - 11rem)))",
                }}
              >
                
              </Popover.Panel>
            </Transition>
          </Popover>

          <Link
            href={getLocalizedPathname("/", locale)}
            className="flex items-center gap-3"
          >
          
          </Link>
        </div>

        <nav className="hidden items-center gap-1.5 lg:flex">
          {navItems.map((item) =>
            item.isLink && item.href ? (
              <Link
                key={item.href}
                href={getLocalizedPathname(item.href, locale)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  router.pathname === item.href
                    ? "bg-orange-50 text-orange-700"
                    : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900"
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <span
                key={item.label}
                className="cursor-default rounded-full px-4 py-2 text-sm font-medium text-zinc-400"
              >
                {item.label}
              </span>
            ),
          )}
        </nav>

        <div className="flex items-center gap-3">
          
        </div>
      </div>
    </header>
  );
}