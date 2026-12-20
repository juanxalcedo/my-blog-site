import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { supabase } from "../../lib/supabaseClient";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Layout, LayoutContent, VStack, HStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Center } from "@astryxdesign/core/Center";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";

export default function Home() {
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch 6 most recent products
        const { data: products, error: productError } = await supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(6);

        if (productError) throw productError;
        setRecentProducts(products || []);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // AppShell paints the theme's black page and holds the top nav.
  // Layout centers the content at a comfortable max width.
  // The VStack keeps Layout + Footer as one block so the page grows to fit both.
  // mobileNav={false}: our Navbar has its own phone layout, so no extra ☰ drawer.
  return (
    <AppShell height="auto" variant="wash" topNav={<Navbar />} mobileNav={false}>
      <VStack gap={0}>
        <Layout
          height="auto"
          contentWidth={1200}
          content={
            <LayoutContent padding={6}>
              <VStack gap={6}>
                {/* Section header: title + link to the full shop */}
                <HStack hAlign="between" vAlign="center" gap={4}>
                  <Heading level={1}>Recently added</Heading>
                  <Button label="View all" href="/shop" />
                </HStack>

                {loading ? (
                  <ProductGrid>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <SkeletonCard key={i} index={i} />
                    ))}
                  </ProductGrid>
                ) : recentProducts.length === 0 ? (
                  <Center padding={10}>
                    <Text color="secondary">No records available right now.</Text>
                  </Center>
                ) : (
                  <ProductGrid>
                    {recentProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </ProductGrid>
                )}
              </VStack>
            </LayoutContent>
          }
        />
        <Footer />
      </VStack>
    </AppShell>
  );
}

// Responsive grid: as many columns as fit (at least 220px each), up to 4.
function ProductGrid({ children }) {
  return (
    <Grid columns={{ minWidth: 220, max: 4 }} gap={6}>
      {children}
    </Grid>
  );
}

// Grey placeholder in the same shape as ProductCard, shown while loading.
function SkeletonCard({ index }) {
  return (
    <Card padding={0}>
      <VStack gap={0}>
        <AspectRatio ratio={1}>
          <Skeleton radius="none" index={index} />
        </AspectRatio>
        <VStack gap={2} padding={4}>
          <Skeleton height={12} width="50%" index={index} />
          <Skeleton height={18} width="80%" index={index} />
          <Skeleton height={20} width="30%" index={index} />
        </VStack>
      </VStack>
    </Card>
  );
}
