import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Layout, LayoutContent, VStack } from "@astryxdesign/core/Layout";

// The frame every page shares: black page, header, centered content, footer.
// contentWidth narrows the content column (e.g. 800 for order pages).
export default function PageFrame({ children, contentWidth = 1200 }) {
  return (
    <AppShell height="auto" variant="wash" topNav={<Navbar />} mobileNav={false}>
      <VStack gap={0}>
        <Layout
          height="auto"
          contentWidth={contentWidth}
          content={<LayoutContent padding={6}>{children}</LayoutContent>}
        />
        <Footer />
      </VStack>
    </AppShell>
  );
}
