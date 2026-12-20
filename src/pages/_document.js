import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    // data-theme="dark": the page is dark from the very first paint (3K is dark-only).
    <Html lang="en" data-theme="dark">
      <Head />
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
