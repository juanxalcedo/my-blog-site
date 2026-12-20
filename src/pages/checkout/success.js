import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useCart } from "../../context/CartContext";
import { FiCheckCircle } from "react-icons/fi";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Layout, LayoutContent, VStack } from "@astryxdesign/core/Layout";
import { Center } from "@astryxdesign/core/Center";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";

export default function Success() {
  const router = useRouter();
  const { session_id } = router.query;
  const [emailStatus, setEmailStatus] = useState(null); // 'success', 'failed', or null
  const { clearCart } = useCart();

  useEffect(() => {
    const sendConfirmationEmail = async () => {
      if (!session_id) return;

      try {
        // Deduct stock (idempotent — safe to call on refresh)
        await fetch("/api/checkout/deduct-stock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id }),
        });

        // Query the order by stripe_session_id
        const ordersRes = await fetch(
          `/api/orders-by-session?session_id=${session_id}`,
        );
        const orderData = await ordersRes.json();

        if (orderData.order) {
          // Send confirmation email
          const emailRes = await fetch("/api/send-order-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: orderData.order.id }),
          });

          // Check if email send was successful
          if (emailRes.ok) {
            setEmailStatus("success");
            clearCart();
          } else {
            console.error("Email send failed:", await emailRes.json());
            setEmailStatus("failed");
          }
        }
      } catch (err) {
        console.error("Failed to send confirmation email:", err);
        setEmailStatus("failed");
      }
    };

    sendConfirmationEmail();
  }, [session_id]);

  // Same frame as the other pages: black page, header, centered content, footer.
  return (
    <AppShell height="auto" variant="wash" topNav={<Navbar />} mobileNav={false}>
      <VStack gap={0}>
        <Layout
          height="auto"
          contentWidth={1200}
          content={
            <LayoutContent padding={6}>
              <Center padding={10}>
                <VStack gap={4} hAlign="center" maxWidth={560}>
                  <Icon icon={FiCheckCircle} size="lg" color="accent" />
                  <Heading level={1} justify="center">
                    Payment successful
                  </Heading>
                  <Text type="large" color="secondary" display="block" justify="center">
                    Thank you for your purchase. You&apos;ll receive an email confirmation
                    shortly.
                  </Text>

                  {emailStatus === "failed" && (
                    <Banner
                      status="warning"
                      title="We had trouble sending your confirmation email."
                      description="Please check your email or contact support."
                    />
                  )}

                  <Text type="supporting" color="secondary" display="block" justify="center">
                    Order details have been sent to your email address.
                  </Text>
                  <Button label="Continue shopping" variant="primary" size="lg" href="/shop" />
                </VStack>
              </Center>
            </LayoutContent>
          }
        />
        <Footer />
      </VStack>
    </AppShell>
  );
}
