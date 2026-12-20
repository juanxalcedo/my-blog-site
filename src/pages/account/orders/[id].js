import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { supabaseClient } from "../../../../lib/supabaseClient";
import PageFrame from "@/components/PageFrame";
import { VStack, HStack } from "@astryxdesign/core/Layout";
import { StackItem } from "@astryxdesign/core/Stack";
import { Center } from "@astryxdesign/core/Center";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Divider } from "@astryxdesign/core/Divider";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Banner } from "@astryxdesign/core/Banner";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { StatusDot } from "@astryxdesign/core/StatusDot";

// How each order status is shown: a coloured dot and a label.
const STATUS_COLORS = {
  pending: { variant: "warning", label: "Pending" },
  paid: { variant: "success", label: "Paid" },
  shipped: { variant: "accent", label: "Shipped" },
  delivered: { variant: "neutral", label: "Delivered" },
  cancelled: { variant: "error", label: "Cancelled" },
};

export default function OrderDetails() {
  const router = useRouter();
  const { id } = router.query;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const load = async () => {
      const {
        data: { session },
      } = await supabaseClient.auth.getSession();
      if (!session) {
        router.replace("/login");
        return;
      }
      try {
        const res = await fetch(`/api/orders/${id}`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (!res.ok) {
          const { error: msg } = await res.json();
          setError(msg || "Failed to fetch order");
          return;
        }
        setOrder(await res.json());
      } catch (err) {
        console.error(err);
        setError("Failed to load order.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  const status = order
    ? STATUS_COLORS[order.status] || STATUS_COLORS.pending
    : null;

  const address = order?.shipping_address;

  return (
    <PageFrame contentWidth={800}>
      <VStack gap={6}>
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/account/orders">My orders</BreadcrumbItem>
          <BreadcrumbItem>
            {order ? `Order #${order.id.slice(0, 8).toUpperCase()}` : "Order"}
          </BreadcrumbItem>
        </Breadcrumbs>

        {loading ? (
          <VStack gap={4}>
            <Skeleton height={28} width="40%" />
            <Skeleton height={16} width="30%" />
            <Skeleton height={160} />
          </VStack>
        ) : error ? (
          <Banner status="error" title={error} />
        ) : !order ? (
          <Center padding={10}>
            <Text color="secondary">Order not found.</Text>
          </Center>
        ) : (
          <>
            {/* Header: order number, date, status */}
            <HStack hAlign="between" vAlign="start" gap={3} wrap="wrap">
              <VStack gap={1}>
                <Heading level={1}>Order #{order.id.slice(0, 8).toUpperCase()}</Heading>
                <Text color="secondary">
                  Placed on{" "}
                  {new Date(order.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </Text>
              </VStack>
              <HStack gap={2} vAlign="center">
                <StatusDot variant={status.variant} label={status.label} />
                <Text weight="semibold">{status.label}</Text>
              </HStack>
            </HStack>

            {/* Items */}
            <Card padding={6}>
              <VStack gap={4}>
                <Heading level={2}>Items</Heading>
                {order.order_items?.map((item) => (
                  <HStack key={item.id} gap={3} vAlign="center">
                    {item.products?.image_url && (
                      <VStack width={56}>
                        <Card padding={0}>
                          <AspectRatio ratio={1} fit="cover">
                            <img src={item.products.image_url} alt={item.products?.title} />
                          </AspectRatio>
                        </Card>
                      </VStack>
                    )}
                    <StackItem size="fill">
                      <VStack gap={0}>
                        <Text weight="semibold" maxLines={1}>
                          {item.products?.title || "Unknown Product"}
                        </Text>
                        <Text type="supporting" color="secondary">
                          {item.products?.artist} &mdash; Qty: {item.quantity}
                        </Text>
                      </VStack>
                    </StackItem>
                    <Text weight="semibold" hasTabularNumbers>
                      ${(item.price_at_purchase * item.quantity).toFixed(2)}
                    </Text>
                  </HStack>
                ))}
                <Divider />
                <HStack hAlign="between">
                  <Text type="large" weight="bold">
                    Total
                  </Text>
                  <Text type="large" weight="bold" hasTabularNumbers>
                    ${Number(order.total_amount).toFixed(2)}
                  </Text>
                </HStack>
              </VStack>
            </Card>

            {/* Shipping address */}
            <Card padding={6}>
              <VStack gap={3}>
                <Heading level={2}>Shipping address</Heading>
                {address ? (
                  typeof address === "object" ? (
                    <VStack gap={1}>
                      {address.name && <Text>{address.name}</Text>}
                      {address.line1 && <Text>{address.line1}</Text>}
                      {address.line2 && <Text>{address.line2}</Text>}
                      <Text>
                        {[address.city, address.state, address.postal_code]
                          .filter(Boolean)
                          .join(", ")}
                      </Text>
                      {address.country && <Text>{address.country}</Text>}
                    </VStack>
                  ) : (
                    <VStack gap={1}>
                      {String(address)
                        .split("\n")
                        .map((line, i) => (
                          <Text key={i}>{line}</Text>
                        ))}
                    </VStack>
                  )
                ) : (
                  <Text color="secondary">No shipping address on file.</Text>
                )}
              </VStack>
            </Card>
          </>
        )}
      </VStack>
    </PageFrame>
  );
}
