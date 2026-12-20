// globals.css must be the FIRST import: it declares the CSS layer order.
import "@/styles/globals.css";
import { CartProvider } from "@/context/CartContext";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { themes, defaultThemeSlug } from "@/astryx-themes";
import { supabase } from "../../lib/supabaseClient";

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
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="light">
      <LinkProvider component={Link}>
        <CartProvider>
          <Component {...pageProps} />
        </CartProvider>
      </LinkProvider>
    </Theme>
  );
}

export default MyApp;
