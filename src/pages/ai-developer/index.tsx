import type { GetServerSideProps } from "next";

export const getServerSideProps: GetServerSideProps = async () => {
  return {
    redirect: {
      destination: "/tool-developer",
      permanent: true,
    },
  };
};

export default function AiDeveloperRedirectPage() {
  return null;
}
