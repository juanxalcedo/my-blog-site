import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { ProductGrid, ProductGridSkeleton } from "@/components/ProductGrid";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Layout, LayoutContent, VStack, HStack } from "@astryxdesign/core/Layout";
import { Center } from "@astryxdesign/core/Center";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Token } from "@astryxdesign/core/Token";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { search, genre } = router.query;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error("Failed to fetch products:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = products;

    if (genre) {
      result = result.filter(
        (p) => p.genre?.toLowerCase() === genre.toLowerCase(),
      );
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.artist?.toLowerCase().includes(q),
      );
    }

    return result;
  }, [products, genre, search]);

  const clearFilter = (key) => {
    const query = { ...router.query };
    delete query[key];
    router.push({ pathname: "/shop", query });
  };

  // Page title: the genre being browsed, or "All records".
  const title = genre || (search ? "Search results" : "All records");
  const count = filteredProducts.length;

  // Same frame as the homepage: black page, header, centered content, footer.
  return (
    <AppShell height="auto" variant="wash" topNav={<Navbar />} mobileNav={false}>
      <VStack gap={0}>
        <Layout
          height="auto"
          contentWidth={1200}
          content={
            <LayoutContent padding={6}>
              <VStack gap={6}>
                {/* Title + number of records */}
                <VStack gap={3}>
                  <HStack hAlign="between" vAlign="end" gap={4} wrap="wrap">
                    <Heading level={1}>{title}</Heading>
                    {!loading && (
                      <Text color="secondary">
                        {count} {count === 1 ? "record" : "records"}
                      </Text>
                    )}
                  </HStack>

                  {/* Active filters, each removable with its × */}
                  {(genre || search) && (
                    <HStack gap={2} wrap="wrap">
                      {genre && (
                        <Token
                          label={genre}
                          description="Genre filter"
                          onRemove={() => clearFilter("genre")}
                        />
                      )}
                      {search && (
                        <Token
                          label={`\u201c${search}\u201d`}
                          description="Search filter"
                          onRemove={() => clearFilter("search")}
                        />
                      )}
                    </HStack>
                  )}
                </VStack>

                {loading ? (
                  <ProductGridSkeleton />
                ) : count === 0 ? (
                  <Center padding={10}>
                    <VStack gap={4} hAlign="center">
                      <Text color="secondary">
                        No records found
                        {genre ? ` in "${genre}"` : ""}
                        {search ? ` for "${search}"` : ""}.
                      </Text>
                      <Button label="View all records" href="/shop" />
                    </VStack>
                  </Center>
                ) : (
                  <ProductGrid>
                    {filteredProducts.map((product) => (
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
