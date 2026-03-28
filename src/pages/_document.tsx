import Document, {
  Head,
  Html,
  Main,
  NextScript,
  type DocumentContext,
  type DocumentInitialProps,
} from "next/document";

type DocumentProps = DocumentInitialProps & {
  locale: string;
};

class CustomDocument extends Document<DocumentProps> {
  static async getInitialProps(ctx: DocumentContext): Promise<DocumentProps> {
    const initialProps = await Document.getInitialProps(ctx);

    return {
      ...initialProps,
      locale: ctx.locale ?? "en",
    };
  }

  render() {
    const locale = this.props.locale ?? "en";

    return (
      <Html lang={locale}>
        <Head>
          <meta name="theme-color" content="#0ea5e9" />
          <meta
            name="google-site-verification"
            content="3jvBRXFPe3JRFE_gBicszdd3MYLR6QCbjUVM7GDfe54"
          />
          <meta
            name="google-adsense-account"
            content="ca-pub-8941795822542636"
          ></meta>
          <script
            async
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8941795822542636"
            crossOrigin="anonymous"
          ></script>
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="apple-touch-icon" href="/favicon.svg" />
        </Head>
        <body className="antialiased">
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default CustomDocument;
