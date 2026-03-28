import type { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/pages/serverSideTranslations";

export async function getStaticTranslationProps(
  context: GetStaticPropsContext
) {
  const locale =
    context.locale && context.locale !== "default" ? context.locale : "en";

  return {
    props: {
      ...(await serverSideTranslations(locale, ["common"])),
    },
  };
}
