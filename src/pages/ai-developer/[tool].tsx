import type { GetServerSideProps } from "next";

export const getServerSideProps: GetServerSideProps = async (context) => {
  const tool = context.params?.tool;

  if (typeof tool !== "string" || !tool) {
    return {
      notFound: true,
    };
  }

  if (tool === "json-to-default-value") {
    return {
      redirect: {
        destination: "/tool-developer/json-to-string",
        permanent: true,
      },
    };
  }

  if (tool === "rsa-tools") {
    return {
      redirect: {
        destination: "/tool-developer/rsa-tools",
        permanent: true,
      },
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
