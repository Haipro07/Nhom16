import type { GetStaticProps } from "next";
import Link from "next/link";
import { useTranslation } from "next-i18next/pages";

import SiteSeo from "@/components/seo/site-seo";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

type ToolCard = {
  action: string;
  accent: string;
  badge: string;
  description: string;
  href: string;
  tone: string;
  title: string;
};

type SuiteCard = {
  action: string;
  accent: string;
  badge: string;
  bullets: string[];
  description: string;
  href: string;
  tone: string;
  title: string;
};

export default function Home() {
  const { i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const locale = normalizeLocale(i18n.language);
  const homeUrl = getAbsoluteUrl(getLocalizedPathname("/", locale));

  const copy = isVietnamese
    ? {
        badge: "Bộ công cụ web",
        title: "Nền tảng công cụ AI, developer, và chỉnh ảnh trực tuyến.",
        description:
          "Đây là website giới thiệu toàn bộ các nhóm tính năng của hệ thống. Bạn có thể xử lý dữ liệu cho developer, tạo nội dung bằng AI, hoặc chỉnh ảnh ngay trong trình duyệt mà không cần cài đặt thêm.",
        subtitle:
          "Mỗi chức năng đều có route riêng để người dùng dễ thao tác hơn và công cụ tìm kiếm hiểu cấu trúc site rõ hơn.",
        ctaDeveloper: "Xem Developer Tools",
        ctaAi: "Xem AI Tools",
        ctaImages: "Xem Image Tools",
        featureBadge: "Giới thiệu",
        featureTitle: "Website này có 3 nhóm tính năng chính.",
        featureDescription:
          "Từ xử lý dữ liệu cho developer, tạo nội dung AI, đến các công cụ chỉnh ảnh như xóa nền, ảnh thẻ, watermark, và làm mờ nền.",
        stats: [
          { value: "3", label: "nhóm tính năng" },
          { value: "8", label: "tính năng chính" },
          { value: "100%", label: "chạy trên browser" },
        ],
        suitesTitle: "3 nhóm tính năng chính",
        suitesDescription:
          "Chọn nhanh nhóm phù hợp nếu bạn muốn đi thẳng đến việc cần làm.",
        toolsTitle: "Các tính năng của website",
        toolsDescription:
          "Mỗi thẻ bên dưới là một tính năng riêng của website, được đặt thành route riêng để dễ dùng và dễ SEO hơn.",
        faqBadge: "FAQ",
        faqTitle: "Câu hỏi thường gặp",
        workflowTitle: "Quy trình dùng website",
        workflowItems: [
          "Chọn nhóm tính năng phù hợp từ hero hoặc từ lưới bên dưới.",
          "Mở route riêng để làm việc nhanh và tập trung hơn.",
          "Xử lý và xuất kết quả ngay trong trình duyệt.",
        ],
      }
    : {
        badge: "Web tool hub",
        title: "Free AI, developer, and image tools online.",
        description:
          "This website introduces the full set of features in one place. You can work on developer data, generate AI content, or edit images directly in the browser without installing anything.",
        subtitle:
          "Every feature has its own route so users can work faster and search engines can understand the site structure more clearly.",
        ctaDeveloper: "View Developer Tools",
        ctaAi: "View AI Tools",
        ctaImages: "View Image Tools",
        featureBadge: "Overview",
        featureTitle: "The website has 3 main feature groups.",
        featureDescription:
          "From developer data workflows, to AI content generation, to image tools like background removal, ID photos, watermarking, and background blur.",
        stats: [
          { value: "3", label: "feature groups" },
          { value: "8", label: "core features" },
          { value: "100%", label: "browser-based" },
        ],
        suitesTitle: "3 main feature groups",
        suitesDescription:
          "Jump straight to the group that matches the work you want to finish first.",
        toolsTitle: "Website features",
        toolsDescription:
          "Each card below is a dedicated website feature with its own route for easier use and better SEO.",
        faqBadge: "FAQ",
        faqTitle: "Frequently asked questions",
        workflowTitle: "How the website works",
        workflowItems: [
          "Choose the right feature group from the hero or the cards below.",
          "Open the dedicated route and work in a focused workspace.",
          "Process the task and export the result directly in the browser.",
        ],
      };

  const suiteCards: SuiteCard[] = isVietnamese
    ? [
        {
          href: "/tool-developer",
          badge: "Developer",
          title: "Tools Developer",
          description:
            "Xử lý JSON, YAML, TypeScript, và RSA workflow trong một bộ công cụ.",
          bullets: ["JSON / YAML", "TypeScript", "RSA"],
          accent:
            "border-emerald-100 bg-gradient-to-br from-emerald-500/20 via-teal-300/10 to-white shadow-[0_18px_60px_rgba(16,185,129,0.10)] hover:border-emerald-200",
          tone: "text-emerald-700",
          action: "Mở Developer Tools",
        },
        {
          href: "/ai-tools",
          badge: "AI",
          title: "AI Tools",
          description:
            "AI Speech, AI Gen Prompt, và Remove BG trong một trang thu gọn.",
          bullets: ["Speech", "Prompt", "Remove BG"],
          accent:
            "border-sky-100 bg-gradient-to-br from-sky-500/20 via-cyan-300/10 to-white shadow-[0_18px_60px_rgba(14,165,233,0.10)] hover:border-sky-200",
          tone: "text-sky-700",
          action: "Mở AI Tools",
        },
        {
          href: "/image-tools",
          badge: "Image",
          title: "Image Tools",
          description:
            "Remove BG, Convert Image, ID Photo, Watermark, và Blur Background.",
          bullets: ["Remove BG", "ID Photo", "Watermark"],
          accent:
            "border-orange-100 bg-gradient-to-br from-orange-500/20 via-amber-300/10 to-white shadow-[0_18px_60px_rgba(249,115,22,0.10)] hover:border-orange-200",
          tone: "text-orange-700",
          action: "Mở Image Tools",
        },
      ]
    : [
        {
          href: "/tool-developer",
          badge: "Developer",
          title: "Tools Developer",
          description:
            "JSON, YAML, TypeScript, and RSA workflows in one focused suite.",
          bullets: ["JSON / YAML", "TypeScript", "RSA"],
          accent:
            "border-emerald-100 bg-gradient-to-br from-emerald-500/20 via-teal-300/10 to-white shadow-[0_18px_60px_rgba(16,185,129,0.10)] hover:border-emerald-200",
          tone: "text-emerald-700",
          action: "Open Developer Tools",
        },
        {
          href: "/ai-tools",
          badge: "AI",
          title: "AI Tools",
          description:
            "AI Speech, AI Gen Prompt, and Remove BG in one compact page.",
          bullets: ["Speech", "Prompt", "Remove BG"],
          accent:
            "border-sky-100 bg-gradient-to-br from-sky-500/20 via-cyan-300/10 to-white shadow-[0_18px_60px_rgba(14,165,233,0.10)] hover:border-sky-200",
          tone: "text-sky-700",
          action: "Open AI Tools",
        },
        {
          href: "/image-tools",
          badge: "Image",
          title: "Image Tools",
          description:
            "Remove BG, Convert Image, ID Photo, Watermark, and Blur Background.",
          bullets: ["Remove BG", "ID Photo", "Watermark"],
          accent:
            "border-orange-100 bg-gradient-to-br from-orange-500/20 via-amber-300/10 to-white shadow-[0_18px_60px_rgba(249,115,22,0.10)] hover:border-orange-200",
          tone: "text-orange-700",
          action: "Open Image Tools",
        },
      ];

  const toolCards: ToolCard[] = isVietnamese
    ? [
        {
          href: "/tool-developer",
          badge: "Developer",
          title: "JSON / YAML / RSA",
          description:
            "Định dạng, chuyển đổi, và xử lý RSA key workflow từ một route duy nhất trong browser.",
          accent:
            "border-emerald-100 bg-gradient-to-br from-emerald-500/20 via-teal-300/10 to-white",
          action: "Mở route",
          tone: "text-emerald-700",
        },
        {
          href: "/ai-speech",
          badge: "AI Speech",
          title: "Chuyển văn bản thành giọng nói",
          description:
            "Nhập văn bản, chọn giọng đọc, và nghe preview trực tiếp trong browser.",
          accent:
            "border-sky-100 bg-gradient-to-br from-cyan-500/20 via-sky-300/10 to-white",
          action: "Mở AI Speech",
          tone: "text-sky-700",
        },
        {
          href: "/ai-gen-prompt",
          badge: "Prompt",
          title: "AI Gen Prompt",
          description:
            "Tạo prompt cho writing, coding, learning, planning, và social content.",
          accent:
            "border-blue-100 bg-gradient-to-br from-blue-500/20 via-sky-300/10 to-white",
          action: "Mở Prompt Builder",
          tone: "text-blue-700",
        },
        {
          href: "/remove-bg",
          badge: "Remove BG",
          title: "Xóa nền ảnh",
          description:
            "Loại bỏ background và tải xuống PNG trong suốt hoặc WEBP trong suốt.",
          accent:
            "border-amber-100 bg-gradient-to-br from-amber-500/20 via-orange-300/10 to-white",
          action: "Mở Remove BG",
          tone: "text-amber-700",
        },
        {
          href: "/convert-image",
          badge: "Convert",
          title: "Đổi đuôi ảnh",
          description:
            "Chuyển PNG, JPG, và WEBP nhanh ngay trong trình duyệt.",
          accent:
            "border-orange-100 bg-gradient-to-br from-orange-500/20 via-amber-300/10 to-white",
          action: "Mở Convert Image",
          tone: "text-orange-700",
        },
        {
          href: "/portrait-id-photo",
          badge: "ID Photo",
          title: "Ảnh chân dung sang ảnh thẻ",
          description:
            "Căn ảnh 3x4 hoặc 4x6, đổi nền, và xuất file ảnh thẻ ngay.",
          accent:
            "border-sky-100 bg-gradient-to-br from-sky-500/20 via-cyan-300/10 to-white",
          action: "Mở ID Photo",
          tone: "text-sky-700",
        },
        {
          href: "/image-watermark",
          badge: "Watermark",
          title: "Đóng dấu logo",
          description:
            "Chèn text hoặc logo lên ảnh với vị trí và độ trong suốt có thể chỉnh.",
          accent:
            "border-pink-100 bg-gradient-to-br from-pink-500/20 via-rose-300/10 to-white",
          action: "Mở Watermark",
          tone: "text-pink-700",
        },
        {
          href: "/blur-background",
          badge: "Blur",
          title: "Làm mờ nền",
          description:
            "Làm mờ background của ảnh chân dung để nổi bật chủ thể rõ hơn.",
          accent:
            "border-emerald-100 bg-gradient-to-br from-emerald-500/20 via-cyan-300/10 to-white",
          action: "Mở Blur Background",
          tone: "text-emerald-700",
        },
      ]
    : [
        {
          href: "/tool-developer",
          badge: "Developer",
          title: "JSON / YAML / RSA",
          description:
            "Format, convert, and handle RSA key workflows from a single browser route.",
          accent:
            "border-emerald-100 bg-gradient-to-br from-emerald-500/20 via-teal-300/10 to-white",
          action: "Open route",
          tone: "text-emerald-700",
        },
        {
          href: "/ai-speech",
          badge: "AI Speech",
          title: "Text to speech",
          description:
            "Enter text, pick a voice, and preview speech directly in the browser.",
          accent:
            "border-sky-100 bg-gradient-to-br from-cyan-500/20 via-sky-300/10 to-white",
          action: "Open AI Speech",
          tone: "text-sky-700",
        },
        {
          href: "/ai-gen-prompt",
          badge: "Prompt",
          title: "AI Gen Prompt",
          description:
            "Create prompts for writing, coding, learning, planning, and social content.",
          accent:
            "border-blue-100 bg-gradient-to-br from-blue-500/20 via-sky-300/10 to-white",
          action: "Open Prompt Builder",
          tone: "text-blue-700",
        },
        {
          href: "/remove-bg",
          badge: "Remove BG",
          title: "Background remover",
          description:
            "Remove image backgrounds and download transparent PNG or WEBP results.",
          accent:
            "border-amber-100 bg-gradient-to-br from-amber-500/20 via-orange-300/10 to-white",
          action: "Open Remove BG",
          tone: "text-amber-700",
        },
        {
          href: "/convert-image",
          badge: "Convert",
          title: "Convert image",
          description:
            "Convert PNG, JPG, and WEBP files quickly in the browser.",
          accent:
            "border-orange-100 bg-gradient-to-br from-orange-500/20 via-amber-300/10 to-white",
          action: "Open Convert Image",
          tone: "text-orange-700",
        },
        {
          href: "/portrait-id-photo",
          badge: "ID Photo",
          title: "Portrait to ID photo",
          description:
            "Frame 3x4 or 4x6 ID photos, change the background, and export fast.",
          accent:
            "border-sky-100 bg-gradient-to-br from-sky-500/20 via-cyan-300/10 to-white",
          action: "Open ID Photo",
          tone: "text-sky-700",
        },
        {
          href: "/image-watermark",
          badge: "Watermark",
          title: "Logo stamp",
          description:
            "Add text or logo watermarks with adjustable position and opacity.",
          accent:
            "border-pink-100 bg-gradient-to-br from-pink-500/20 via-rose-300/10 to-white",
          action: "Open Watermark",
          tone: "text-pink-700",
        },
        {
          href: "/blur-background",
          badge: "Blur",
          title: "Blur background",
          description:
            "Blur portrait backgrounds to make the subject stand out more clearly.",
          accent:
            "border-emerald-100 bg-gradient-to-br from-emerald-500/20 via-cyan-300/10 to-white",
          action: "Open Blur Background",
          tone: "text-emerald-700",
        },
      ];

  const faqItems = isVietnamese
    ? [
        {
          question: "Trang home này nói về cái gì?",
          answer:
            "Trang home giới thiệu website như một nền tảng công cụ tổng hợp, rồi dẫn người dùng vào từng nhóm tính năng riêng.",
        },
        {
          question: "Các công cụ có chạy ngay trên trình duyệt không?",
          answer:
            "Có. Phần lớn tính năng chạy trực tiếp trong trình duyệt để quy trình gọn hơn và dễ dùng hơn.",
        },
        {
          question: "Tại sao mỗi công cụ lại có route riêng?",
          answer:
            "Route riêng giúp người dùng mở đúng chức năng nhanh hơn và giúp SEO hiểu rõ từng tính năng của website.",
        },
      ]
    : [
        {
          question: "What does this home page introduce?",
          answer:
            "It introduces the site as a unified tool platform and points users to each feature group.",
        },
        {
          question: "Do the tools run in the browser?",
          answer:
            "Yes. Most features run directly in the browser to keep the workflow compact and fast.",
        },
        {
          question: "Why does each tool have its own route?",
          answer:
            "Dedicated routes make each feature easier to access for users and easier to index for SEO.",
        },
      ];

  const toolSchemaItems = [
    { name: "Developer Tools", path: "/tool-developer" },
    { name: "AI Speech", path: "/ai-speech" },
    { name: "AI Gen Prompt", path: "/ai-gen-prompt" },
    { name: "Remove BG", path: "/remove-bg" },
    { name: "Convert Image", path: "/convert-image" },
    { name: "Portrait ID Photo", path: "/portrait-id-photo" },
    { name: "Image Watermark", path: "/image-watermark" },
    { name: "Blur Background", path: "/blur-background" },
  ];

  const faqSchema = faqItems.map((item) => ({
    "@context": "https://schema.org",
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  }));

  return (
    <div className="overflow-hidden">
      <SiteSeo
        title={copy.title}
        description={copy.description}
        keywords={[
          "free AI tools",
          "free browser tools",
          "free web tools",
          "developer tools online",
          "developer utilities",
          "developer tools hub",
          "ai developer tools online",
          "AI developer tools",
          "ai tools online",
          "AI tools hub",
          "image tools hub",
          "image tools online",
          "remove background online",
          "remove bg online",
          "background remover",
          "remove background tool",
          "convert image online",
          "image converter online",
          "convert png jpg webp online",
          "png to jpg online",
          "jpg to webp online",
          "webp to png online",
          "portrait to ID photo",
          "id photo maker",
          "passport photo editor",
          "passport photo online",
          "3x4 photo editor",
          "4x6 photo editor",
          "watermark image online",
          "logo watermark online",
          "text watermark image",
          "blur background online",
          "background blur photo",
          "blur photo background",
          "AI speech",
          "ai speech online",
          "text to speech online",
          "AI gen prompt",
          "AI prompt builder",
          "prompt generator online",
          "JSON formatter online",
          "JSON formatter",
          "JSON to YAML online",
          "YAML to JSON online",
          "YAML converter online",
          "YAML formatter online",
          "RSA tools online",
          "rsa tools",
          "RSA key generator online",
          "RSA sign online",
          "RSA verify online",
          "RSA encrypt online",
          "RSA decrypt online",
          "TypeScript generator online",
          "TypeScript default value generator",
          "công cụ AI miễn phí",
          "công cụ developer online",
          "công cụ image online",
          "xóa nền online",
          "đổi đuôi ảnh online",
          "ảnh thẻ online",
          "đóng dấu logo online",
          "làm mờ nền online",
          "chuyển văn bản thành giọng nói",
          "tạo prompt AI",
          "trang chủ công cụ web",
          "web tools homepage",
          "all tools page",
        ]}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: homeUrl,
            description: copy.description,
            inLanguage: locale === "vi" ? "vi-VN" : "en",
          },
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: copy.title,
            description: copy.description,
            url: homeUrl,
            inLanguage: locale === "vi" ? "vi-VN" : "en",
            hasPart: toolSchemaItems.map((item, index) => ({
              "@type": "WebPage",
              name: item.name,
              url: getAbsoluteUrl(getLocalizedPathname(item.path, locale)),
              position: index + 1,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Available tools",
            itemListOrder: "https://schema.org/ItemListOrderAscending",
            numberOfItems: toolSchemaItems.length,
            itemListElement: toolSchemaItems.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.name,
              item: getAbsoluteUrl(getLocalizedPathname(item.path, locale)),
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqSchema,
          },
        ]}
      />

      <section className="relative">
        <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.28),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(249,115,22,0.18),_transparent_34%)]" />

        <div className="mx-auto flex w-full max-w-[88rem] flex-col justify-center px-3 py-10 sm:px-5 sm:py-14">
          <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-3 rounded-full border border-sky-200/80 bg-white/80 px-4 py-2 text-sm font-medium text-sky-700 shadow-sm backdrop-blur">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                {copy.badge}
              </div>

              <div className="space-y-5">
                <div className="max-w-2xl rounded-[1.8rem] border border-emerald-200 bg-emerald-50/90 p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase text-emerald-700">
                    {copy.featureBadge}
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold uppercase text-zinc-950 sm:text-3xl">
                    {copy.featureTitle}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-zinc-700 sm:text-base">
                    {copy.featureDescription}
                  </p>
                </div>

                <h1 className="max-w-4xl text-4xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
                  {copy.title}
                </h1>
                <p className="max-w-2xl text-base leading-8 text-zinc-600 sm:text-lg">
                  {copy.description}
                </p>
                <p className="max-w-2xl text-sm leading-7 text-zinc-500">
                  {copy.subtitle}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/tool-developer"
                  className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-200 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-emerald-600"
                >
                  {copy.ctaDeveloper}
                </Link>
                <Link
                  href="/ai-tools"
                  className="inline-flex items-center justify-center rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-200 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-600"
                >
                  {copy.ctaAi}
                </Link>
                <Link
                  href="/image-tools"
                  className="inline-flex items-center justify-center rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-200 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-orange-600"
                >
                  {copy.ctaImages}
                </Link>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {copy.stats.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-3xl border border-white/60 bg-white/75 px-5 py-4 shadow-sm backdrop-blur"
                  >
                    <p className="text-2xl font-semibold text-zinc-950">
                      {item.value}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -left-8 top-8 hidden h-28 w-28 rounded-full bg-sky-200/60 blur-3xl sm:block" />
              <div className="absolute -right-6 bottom-6 hidden h-36 w-36 rounded-full bg-blue-200/60 blur-3xl sm:block" />
              <div className="relative rounded-[2rem] border border-white/70 bg-white/80 p-5 shadow-[0_30px_90px_rgba(14,165,233,0.18)] backdrop-blur">
                <div className="rounded-[1.6rem] bg-zinc-950 p-5 text-white sm:p-7">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <p className="text-xs uppercase text-sky-300">
                        {isVietnamese ? "Quy trình" : "Workflow"}
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold uppercase">
                        {isVietnamese
                          ? "Mở công cụ, nhập dữ liệu, lấy kết quả."
                          : "Open a tool, add input, get the result."}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    {copy.workflowItems.map((step, index) => (
                      <div
                        key={step}
                        className="rounded-3xl border border-white/10 bg-white/5 p-4"
                      >
                        <p className="text-xs uppercase text-sky-300">
                          Step 0{index + 1}
                        </p>
                        <p className="mt-3 text-sm leading-7 text-zinc-300">
                          {step}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[88rem] px-3 py-6 sm:px-5 sm:py-10">
        <div className="rounded-[2rem] border border-sky-100 bg-white/80 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.06)] backdrop-blur sm:p-8">
          <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-sky-500">
                {copy.suitesTitle}
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl font-semibold uppercase text-zinc-950 sm:text-4xl">
                {copy.suitesTitle}
              </h2>
            </div>
            <p className="max-w-xl text-base leading-7 text-zinc-600">
              {copy.suitesDescription}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {suiteCards.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className={`group rounded-[1.6rem] border p-5 transition-all hover:-translate-y-1 ${card.accent}`}
              >
                <p className={`text-xs font-semibold uppercase ${card.tone}`}>
                  {card.badge}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
                  {card.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  {card.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {card.bullets.map((bullet) => (
                    <span
                      key={bullet}
                      className="rounded-full border border-white/70 bg-white/80 px-3 py-1 text-xs font-semibold text-zinc-700"
                    >
                      {bullet}
                    </span>
                  ))}
                </div>
                <div
                  className={`mt-5 inline-flex items-center text-sm font-semibold transition-transform group-hover:translate-x-1 ${card.tone}`}
                >
                  {card.action}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[88rem] px-3 py-6 sm:px-5 sm:py-10">
        <div className="rounded-[2rem] border border-sky-100 bg-white/80 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.06)] backdrop-blur sm:p-8">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase text-sky-500">
              {copy.featureBadge}
            </p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold uppercase text-zinc-950 sm:text-4xl">
              {copy.toolsTitle}
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-zinc-600">
              {copy.toolsDescription}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {toolCards.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className={`group rounded-[1.6rem] border p-5 transition-all hover:-translate-y-1 ${tool.accent}`}
              >
                <p className={`text-xs font-semibold uppercase ${tool.tone}`}>
                  {tool.badge}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-zinc-950">
                  {tool.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  {tool.description}
                </p>
                <div
                  className={`mt-4 inline-flex items-center text-sm font-semibold transition-transform group-hover:translate-x-1 ${tool.tone}`}
                >
                  {tool.action}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-12 pt-6 sm:px-5 sm:pb-20">
        <div className="grid gap-4 rounded-[2rem] border border-zinc-200 bg-white/90 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.06)] backdrop-blur sm:p-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold uppercase text-sky-500">
              {copy.faqBadge}
            </p>
            <h2 className="mt-3 text-3xl font-semibold uppercase text-zinc-950 sm:text-4xl">
              {copy.faqTitle}
            </h2>
          </div>
          <div className="grid gap-3">
            {faqItems.map((item) => (
              <div
                key={item.question}
                className="rounded-3xl border border-sky-100 bg-sky-50/60 p-5"
              >
                <h3 className="text-lg font-semibold text-zinc-950">
                  {item.question}
                </h3>
                <p className="mt-2 text-sm leading-7 text-zinc-600">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
