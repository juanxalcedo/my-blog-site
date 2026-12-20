import NextLink from "next/link";
import { useCart } from "@/context/CartContext";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Center } from "@astryxdesign/core/Center";
import { VStack, HStack } from "@astryxdesign/core/Layout";
import { StackItem } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";

// "Techno · VG+ · 2019": genre, condition and release year, whichever exist.
function recordDetails(product) {
  const year = product.release_date
    ? new Date(product.release_date).getFullYear()
    : null;
  return [product.genre, product.condition, year].filter(Boolean).join(" · ");
}

// "1 copy" / "3 copies". Shown only when we know the stock.
function copiesLabel(quantity) {
  if (quantity == null || quantity < 1) return null;
  return quantity === 1 ? "1 copy" : `${quantity} copies`;
}

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  // Unchanged from before: same fields, quantity 1.
  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      title: product.title,
      artist: product.artist,
      price: product.price,
      image_url: product.image_url,
      quantity: 1,
    });
  };

  const href = `/shop/${product.id}`;
  const details = recordDetails(product);
  const copies = copiesLabel(product.stock_quantity);

  return (
    // height="100%": every card in a grid row is as tall as the tallest one.
    <Card padding={0} height="100%">
      <VStack gap={0} height="100%">
        {/* Cover photo, square, links to the product page.
            Next's own Link here: Astryx's Link wraps children in inline text,
            which collapses the photo box. */}
        <NextLink href={href} className="block">
          <AspectRatio ratio={1} fit="cover">
            {product.image_url ? (
              <img src={product.image_url} alt={`${product.artist} – ${product.title}`} />
            ) : (
              <Center>
                <Text color="secondary">No photo yet</Text>
              </Center>
            )}
          </AspectRatio>
        </NextLink>

        {/* Fills the space under the photo; justify="between" pins the
            price row to the bottom, so buttons line up even when a long
            title wraps to two lines. */}
        <StackItem size="fill">
          <VStack gap={3} padding={4} height="100%" justify="between">
            {/* Artist, title, genre · condition · year */}
            <VStack gap={1}>
              <Text type="supporting" color="secondary" maxLines={1}>
                {product.artist}
              </Text>
              <Link href={href} color="primary" type="large" weight="semibold" display="block" maxLines={2}>
                {product.title}
              </Link>
              {details && (
                <Text type="supporting" color="secondary">
                  {details}
                </Text>
              )}
            </VStack>

            {/* Price + copies left, and the add-to-cart button */}
            <HStack hAlign="between" vAlign="center" gap={2}>
              <VStack gap={0}>
                <Text type="large" weight="bold" hasTabularNumbers>
                  ${product.price?.toFixed(2)}
                </Text>
                {copies && (
                  <Text type="supporting" color="secondary">
                    {copies}
                  </Text>
                )}
              </VStack>
              <Button label="Add to cart" variant="primary" onClick={handleAddToCart} />
            </HStack>
          </VStack>
        </StackItem>
      </VStack>
    </Card>
  );
}
