// globals.css must be the FIRST import: it declares the CSS layer order.
import "@/styles/globals.css";
import { CartProvider } from "@/context/CartContext";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
// The built 3K theme: its object and its CSS. Rebuild both after editing
// src/themes/threek/threekTheme.mjs:  npx astryx theme build src/themes/threek/threekTheme.mjs
// We don't import the CLI-generated src/astryx-themes.js: it imports CSS itself,
// which the Pages Router forbids outside _app.js. It stays as the CLI's theme record.
import { threekTheme, colorModes } from "@/themes/threek/threek.js";
import "@/themes/threek/threek.css";
import { Inter } from "next/font/google";
import { supabase } from "../../lib/supabaseClient";

// next/font downloads Inter at build time and serves it from our own domain.
// The 3K theme reads it through the --font-inter CSS variable.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

function MyApp({ Component, pageProps }) {
  const router = useRouter();

  useEffect(() => {
    // If Supabase redirects back with auth tokens in the hash, route by type
    if (
      typeof window !== "undefined" &&
      window.location.hash.includes("access_token")
    ) {
      if (window.location.hash.includes("type=recovery")) {
        router.replace("/auth/reset-password");
      } else {
        router.replace("/auth/confirm");
      }
      return;
    }

    supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        console.log("Auth state changed:", event, session?.user?.email);
      }
    });
  }, []);

  // Theme: gives every Astryx component its colors, spacing and fonts.
  // LinkProvider: makes Astryx links use Next's <Link> (fast page changes).
  // The <style> tag defines --font-inter for the whole page (the Pages Router
  // has no root layout to put next/font's class on <html>).
  return (
    <Theme theme={threekTheme} mode={colorModes[0]}>
      <style jsx global>{`
        :root {
          --font-inter: ${inter.style.fontFamily};
        }
      `}</style>
      <LinkProvider component={Link}>
        <CartProvider>
          <Component {...pageProps} />
        </CartProvider>
      </LinkProvider>
    </Theme>
  );
}

export default MyApp;
