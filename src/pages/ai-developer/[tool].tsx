import type { GetServerSideProps } from "next";

export const getServerSideProps: GetServerSideProps = async (context) => {
  const tool = context.params?.tool;

  if (typeof tool !== "string" || !tool) {
    return {
      notFound: true,
    };
  }

  return {
    redirect: {
      destination: `/tool-developer/${tool}`,
      permanent: true,
    },
  };
};

export default function AiDeveloperToolRedirectPage() {
  return null;
}
