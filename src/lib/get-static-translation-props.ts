import type { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/pages/serverSideTranslations";

export async function getStaticTranslationProps(
  context: GetStaticPropsContext
) {
  const locale = context.locale === "vi" ? "vi" : "en";

  return {
    props: {
      ...(await serverSideTranslations(locale, ["common"])),
    },
  };
}
