import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useCart } from "@/context/CartContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FiMinus, FiPlus } from "react-icons/fi";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Layout, LayoutContent, VStack, HStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Center } from "@astryxdesign/core/Center";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Divider } from "@astryxdesign/core/Divider";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { useToast } from "@astryxdesign/core/Toast";

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const showToast = useToast();

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${id}`);
        if (!res.ok) throw new Error("Product not found");
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        console.error("Failed to fetch product:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Same cart call as before; the confirmation is now an Astryx toast.
  const handleAddToCart = () => {
    addToCart(product, quantity);
    showToast({
      body: `Added to cart: ${product.title}`,
      uniqueID: "added-to-cart",
    });
  };

  // Same frame as the homepage and shop: black page, header, centered content, footer.
  const page = (content) => (
    <AppShell height="auto" variant="wash" topNav={<Navbar />} mobileNav={false}>
      <VStack gap={0}>
        <Layout
          height="auto"
          contentWidth={1200}
          content={<LayoutContent padding={6}>{content}</LayoutContent>}
        />
        <Footer />
      </VStack>
    </AppShell>
  );

  if (loading) {
    // Grey placeholders in the shape of the page.
    return page(
      <Grid columns={{ minWidth: 320, max: 2 }} gap={10}>
        <AspectRatio ratio={1}>
          <Skeleton />
        </AspectRatio>
        <VStack gap={4}>
          <Skeleton height={16} width="40%" />
          <Skeleton height={32} width="80%" />
          <Skeleton height={28} width="25%" />
          <Skeleton height={48} width="100%" />
        </VStack>
      </Grid>,
    );
  }

  if (!product) {
    return page(
      <Center padding={10}>
        <VStack gap={4} hAlign="center">
          <Text color="secondary">Record not found.</Text>
          <Button label="Back to all records" href="/shop" />
        </VStack>
      </Center>,
    );
  }

  const releaseDate = product.release_date
    ? new Date(product.release_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const stock = product.stock_quantity;
  // The most copies someone can pick: what's in stock (no cap if stock is unknown).
  const maxQuantity = stock == null ? Infinity : stock;
  const isSoldOut = maxQuantity < 1;
  const availability =
    stock == null
      ? null
      : stock < 1
        ? "Out of stock"
        : stock === 1
          ? "1 copy available"
          : `${stock} copies available`;

  return page(
    <VStack gap={6}>
      {/* All records / Techno / This record */}
      <Breadcrumbs variant="supporting">
        <BreadcrumbItem href="/shop">All records</BreadcrumbItem>
        {product.genre && (
          <BreadcrumbItem href={`/shop?genre=${encodeURIComponent(product.genre)}`}>
            {product.genre}
          </BreadcrumbItem>
        )}
        <BreadcrumbItem isCurrent>{product.title}</BreadcrumbItem>
      </Breadcrumbs>

      {/* Photo on the left, details + buy on the right (stacked on phones) */}
      <Grid columns={{ minWidth: 320, max: 2 }} gap={10} align="start">
        <Card padding={0}>
          <AspectRatio ratio={1} fit="cover">
            {product.image_url ? (
              <img src={product.image_url} alt={`${product.artist} – ${product.title}`} />
            ) : (
              <Center>
                <Text color="secondary">No photo yet</Text>
              </Center>
            )}
          </AspectRatio>
        </Card>

        <VStack gap={6}>
          {/* Artist, title, price, availability */}
          <VStack gap={2}>
            <Text type="large" color="secondary">
              {product.artist}
            </Text>
            <Heading level={1}>{product.title}</Heading>
            <Text size="2xl" weight="bold" hasTabularNumbers>
              ${product.price.toFixed(2)}
            </Text>
            {availability && <Text color="secondary">{availability}</Text>}
          </VStack>

          {/* Quantity + Add to cart */}
          <VStack gap={3}>
            <HStack gap={1} vAlign="center">
              <Button
                label="Decrease quantity"
                variant="ghost"
                isIconOnly
                icon={<Icon icon={FiMinus} size="sm" />}
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                isDisabled={quantity <= 1 || isSoldOut}
              />
              <Center width={80}>
                <NumberInput
                  label="Quantity"
                  isLabelHidden
                  value={quantity}
                  onChange={(value) => setQuantity(Math.min(maxQuantity, Math.max(1, value)))}
                  min={1}
                  max={stock == null ? undefined : Math.max(1, stock)}
                  isDisabled={isSoldOut}
                  isIntegerOnly
                />
              </Center>
              <Button
                label="Increase quantity"
                variant="ghost"
                isIconOnly
                icon={<Icon icon={FiPlus} size="sm" />}
                onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                isDisabled={quantity >= maxQuantity}
              />
            </HStack>
            <Button
              label={isSoldOut ? "Sold out" : "Add to cart"}
              isDisabled={isSoldOut}
              variant="primary"
              size="lg"
              width="100%"
              onClick={handleAddToCart}
            />
          </VStack>

          <Divider />

          {/* Record details as label / value rows */}
          <MetadataList>
            {product.genre && <MetadataListItem label="Genre">{product.genre}</MetadataListItem>}
            {product.format && <MetadataListItem label="Format">{product.format}</MetadataListItem>}
            {product.condition && (
              <MetadataListItem label="Condition">{product.condition}</MetadataListItem>
            )}
            {releaseDate && <MetadataListItem label="Released">{releaseDate}</MetadataListItem>}
          </MetadataList>

          {product.description && (
            <VStack gap={2}>
              <Heading level={2}>About this record</Heading>
              <Text color="secondary" display="block">
                {product.description}
              </Text>
            </VStack>
          )}
        </VStack>
      </Grid>
    </VStack>,
  );
}
