import { useState } from "react";
import { useRouter } from "next/router";
import { useCart } from "@/context/CartContext";
import { useStripe } from "@/context/StripeContext";
import { loadStripe } from "@stripe/stripe-js";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect } from "react";
import { supabaseClient } from "@/../lib/supabaseClient";
import { FiLock } from "react-icons/fi";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Layout, LayoutContent, VStack, HStack } from "@astryxdesign/core/Layout";
import { StackItem } from "@astryxdesign/core/Stack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Center } from "@astryxdesign/core/Center";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Banner } from "@astryxdesign/core/Banner";

export default function Checkout() {
  const router = useRouter();
  const { cart, getTotalPrice } = useCart();
  const [email, setEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState(""); // Add this

  // Add this useEffect to get auth token
  useEffect(() => {
    const getToken = async () => {
      const {
        data: { session },
      } = await supabaseClient.auth.getSession();
      if (session?.access_token) {
        setToken(session.access_token);
      }
    };
    getToken();
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Create checkout session WITH auth token
      const res = await fetch("/api/checkout/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }), // Add auth token if available
        },
        body: JSON.stringify({
          items: cart,
          email,
          shipping_address: shippingAddress,
        }),
      });

      const data = await res.json();
      console.log("Checkout response:", data);

      if (!res.ok) {
        throw new Error(
          data.details || data.error || "Failed to create checkout session",
        );
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL provided");
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setError(err.message || "Checkout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const money = (n) => `$${n.toFixed(2)}`;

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
          <Text color="secondary">Add a record before checking out.</Text>
          <Button label="Browse records" variant="primary" href="/shop" />
        </VStack>
      </Center>,
    );
  }

  return page(
    <VStack gap={6}>
      <Heading level={1}>Checkout</Heading>

      {/* Form on the left, order summary on the right (stacked on phones) */}
      <Grid columns={{ minWidth: 340, max: 2 }} gap={8} align="start">
        {/* ── Shipping & payment ── */}
        <Card padding={6}>
          <form onSubmit={handleCheckout}>
            <VStack gap={4}>
              <Heading level={2}>Shipping &amp; payment</Heading>

              {error && <Banner status="error" title={error} />}

              <TextInput
                label="Email"
                type="email"
                isRequired
                required
                autoComplete="email"
                placeholder="your@email.com"
                value={email}
                onChange={setEmail}
              />
              <TextArea
                label="Shipping address"
                isRequired
                required
                rows={3}
                autoComplete="street-address"
                placeholder="123 Main St, City, State 12345"
                value={shippingAddress}
                onChange={setShippingAddress}
              />

              <HStack gap={2} vAlign="center">
                <Icon icon={FiLock} size="sm" color="secondary" />
                <Text type="supporting" color="secondary">
                  You&apos;ll be redirected to Stripe to complete payment securely.
                </Text>
              </HStack>

              <VStack gap={2}>
                <Button
                  type="submit"
                  label={loading ? "Processing..." : "Continue to payment"}
                  variant="primary"
                  size="lg"
                  width="100%"
                  isLoading={loading}
                />
                <Button label="Back to cart" size="lg" width="100%" href="/cart" />
              </VStack>
            </VStack>
          </form>
        </Card>

        {/* ── Order summary ── */}
        <Card padding={6}>
          <VStack gap={4}>
            <Heading level={2}>Order summary</Heading>
            {cart.map((item) => (
              <HStack key={item.id} gap={3} vAlign="center">
                <VStack width={48}>
                  <Card padding={0}>
                    <AspectRatio ratio={1} fit="cover">
                      {item.image_url ? (
                        <img src={item.image_url} alt={`${item.artist} – ${item.title}`} />
                      ) : (
                        <Center>
                          <Text type="supporting" color="secondary">
                            –
                          </Text>
                        </Center>
                      )}
                    </AspectRatio>
                  </Card>
                </VStack>
                <StackItem size="fill">
                  <VStack gap={0}>
                    <Text weight="semibold" maxLines={1}>
                      {item.title}
                    </Text>
                    <Text type="supporting" color="secondary">
                      Qty: {item.quantity}
                    </Text>
                  </VStack>
                </StackItem>
                <Text weight="semibold" hasTabularNumbers>
                  {money(item.price * item.quantity)}
                </Text>
              </HStack>
            ))}
            <Divider />
            <HStack hAlign="between">
              <Text type="large" weight="bold">
                Total
              </Text>
              <Text type="large" weight="bold" hasTabularNumbers>
                {money(getTotalPrice())}
              </Text>
            </HStack>
          </VStack>
        </Card>
      </Grid>
    </VStack>,
  );
}
