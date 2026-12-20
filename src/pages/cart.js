import { useEffect, useState } from "react";
import NextLink from "next/link";
import { useCart } from "@/context/CartContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FiMinus, FiPlus, FiX } from "react-icons/fi";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Layout, LayoutContent, VStack, HStack } from "@astryxdesign/core/Layout";
import { StackItem } from "@astryxdesign/core/Stack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Center } from "@astryxdesign/core/Center";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";

const money = (n) => `$${n.toFixed(2)}`;

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, getTotalPrice } = useCart();

  // Live stock for every record (same /api/products the shop page uses), so
  // the + button can stop at the copies actually in stock. Read-only.
  const [stockById, setStockById] = useState({});
  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((products) =>
        setStockById(Object.fromEntries(products.map((p) => [p.id, p.stock_quantity]))),
      )
      .catch((err) => console.error("Failed to load stock:", err));
  }, []);

  // Copies available for an item; Infinity while unknown (no cap, as before).
  const maxFor = (item) => stockById[item.id] ?? item.stock_quantity ?? Infinity;
  // Any item with more copies than are in stock? Checkout would reject it.
  const hasTooMany = cart.some((item) => item.quantity > maxFor(item));

  // Same frame as the other pages: black page, header, centered content, footer.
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

  if (cart.length === 0) {
    return page(
      <Center padding={10}>
        <VStack gap={4} hAlign="center">
          <Heading level={1}>Your cart is empty</Heading>
          <Text color="secondary">Find something for your next set.</Text>
          <Button label="Browse records" variant="primary" href="/shop" />
        </VStack>
      </Center>,
    );
  }

  return page(
    <VStack gap={6}>
      <Heading level={1}>Your cart</Heading>

      {/* Items on the left, summary on the right (stacked on phones) */}
      <Grid columns={{ minWidth: 340, max: 2 }} gap={8} align="start">
        {/* ── Cart items ── */}
        <Card padding={4}>
          <VStack gap={4}>
            {cart.map((item, index) => {
              const max = maxFor(item);
              const isOverStock = item.quantity > max;
              return (
                <VStack key={item.id} gap={4}>
                  {index > 0 && <Divider />}

                  {/* Cover, title / artist / price, remove */}
                  <HStack gap={4} vAlign="start">
                    <VStack width={72}>
                      <NextLink href={`/shop/${item.id}`} className="block">
                        <Card padding={0}>
                          <AspectRatio ratio={1} fit="cover">
                            {item.image_url ? (
                              <img src={item.image_url} alt={`${item.artist} – ${item.title}`} />
                            ) : (
                              <Center>
                                <Text type="supporting" color="secondary">
                                  No photo
                                </Text>
                              </Center>
                            )}
                          </AspectRatio>
                        </Card>
                      </NextLink>
                    </VStack>

                    <StackItem size="fill">
                      <VStack gap={1}>
                        <Link
                          href={`/shop/${item.id}`}
                          color="primary"
                          weight="semibold"
                          display="block"
                          maxLines={2}
                        >
                          {item.title}
                        </Link>
                        <Text type="supporting" color="secondary">
                          {item.artist}
                        </Text>
                        <Text type="supporting" hasTabularNumbers>
                          {money(item.price)}
                        </Text>
                      </VStack>
                    </StackItem>

                    <IconButton
                      label={`Remove ${item.title}`}
                      tooltip="Remove"
                      variant="ghost"
                      size="sm"
                      icon={<Icon icon={FiX} size="sm" />}
                      onClick={() => removeFromCart(item.id)}
                    />
                  </HStack>

                  {/* Quantity stepper and line total */}
                  <HStack hAlign="between" vAlign="center" gap={2}>
                    <HStack gap={1} vAlign="center">
                      <IconButton
                        label="Decrease quantity"
                        variant="ghost"
                        size="sm"
                        icon={<Icon icon={FiMinus} size="sm" />}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      />
                      <Center width={32}>
                        <Text weight="semibold" hasTabularNumbers>
                          {item.quantity}
                        </Text>
                      </Center>
                      <IconButton
                        label="Increase quantity"
                        tooltip={item.quantity >= max ? "No more copies in stock" : undefined}
                        variant="ghost"
                        size="sm"
                        icon={<Icon icon={FiPlus} size="sm" />}
                        onClick={() => updateQuantity(item.id, Math.min(max, item.quantity + 1))}
                        isDisabled={item.quantity >= max}
                      />
                    </HStack>
                    <Text weight="bold" hasTabularNumbers>
                      {money(item.price * item.quantity)}
                    </Text>
                  </HStack>

                  {/* More in the cart than in stock (e.g. added twice) */}
                  {isOverStock && (
                    <Text type="supporting" color="accent">
                      {max < 1
                        ? "Sold out. Please remove it to check out."
                        : `Only ${max} available. Please lower the quantity to check out.`}
                    </Text>
                  )}
                </VStack>
              );
            })}
          </VStack>
        </Card>

        {/* ── Order summary ── */}
        <Card padding={6}>
          <VStack gap={4}>
            <Heading level={2}>Order summary</Heading>
            <HStack hAlign="between">
              <Text color="secondary">Subtotal</Text>
              <Text hasTabularNumbers>{money(getTotalPrice())}</Text>
            </HStack>
            <HStack hAlign="between">
              <Text color="secondary">Shipping</Text>
              <Text color="secondary">Calculated at checkout</Text>
            </HStack>
            <Divider />
            <HStack hAlign="between">
              <Text type="large" weight="bold">
                Total
              </Text>
              <Text type="large" weight="bold" hasTabularNumbers>
                {money(getTotalPrice())}
              </Text>
            </HStack>
            <VStack gap={2}>
              <Button
                label="Proceed to checkout"
                variant="primary"
                size="lg"
                width="100%"
                href="/checkout"
                isDisabled={hasTooMany}
              />
              <Button label="Continue shopping" size="lg" width="100%" href="/shop" />
            </VStack>
          </VStack>
        </Card>
      </Grid>
    </VStack>,
  );
}
