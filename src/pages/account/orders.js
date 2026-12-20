import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { supabaseClient } from "../../../lib/supabaseClient";
import { FiChevronRight } from "react-icons/fi";
import PageFrame from "@/components/PageFrame";
import { VStack, HStack } from "@astryxdesign/core/Layout";
import { Center } from "@astryxdesign/core/Center";
import { Card } from "@astryxdesign/core/Card";
import { List, ListItem } from "@astryxdesign/core/List";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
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

export default function CustomerOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      const {
        data: { session },
      } = await supabaseClient.auth.getSession();
      if (!session) {
        router.replace("/login");
        return;
      }
      try {
        const res = await fetch("/api/orders", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch");
        setOrders(await res.json());
      } catch (err) {
        console.error(err);
        setError("Failed to load your orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <PageFrame contentWidth={800}>
      <VStack gap={6}>
        <VStack gap={2}>
          <Heading level={1}>My orders</Heading>
          <Text color="secondary">View your order history and track shipments.</Text>
        </VStack>

        {loading ? (
          <Card padding={4}>
            <VStack gap={4}>
              {[0, 1, 2].map((i) => (
                <VStack key={i} gap={2}>
                  <Skeleton height={18} width="40%" index={i} />
                  <Skeleton height={14} width="60%" index={i} />
                </VStack>
              ))}
            </VStack>
          </Card>
        ) : error ? (
          <Banner status="error" title={error} />
        ) : orders.length === 0 ? (
          <Center padding={10}>
            <VStack gap={4} hAlign="center">
              <Text color="secondary">You haven&apos;t placed any orders yet.</Text>
              <Button label="Browse the shop" variant="primary" href="/shop" />
            </VStack>
          </Center>
        ) : (
          <Card padding={2}>
            <List hasDividers>
              {orders.map((order) => {
                const status = STATUS_COLORS[order.status] || STATUS_COLORS.pending;
                const date = new Date(order.created_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                });
                const itemCount = order.order_items?.length ?? 0;
                return (
                  <ListItem
                    key={order.id}
                    href={`/account/orders/${order.id}`}
                    label={`Order #${order.id.slice(0, 8).toUpperCase()}`}
                    description={`${date} · ${itemCount} item${itemCount !== 1 ? "s" : ""}`}
                    endContent={
                      <HStack gap={4} vAlign="center">
                        <VStack gap={1} hAlign="end">
                          <Text weight="bold" hasTabularNumbers>
                            ${Number(order.total_amount).toFixed(2)}
                          </Text>
                          <HStack gap={2} vAlign="center">
                            <StatusDot variant={status.variant} label={status.label} />
                            <Text type="supporting" color="secondary">
                              {status.label}
                            </Text>
                          </HStack>
                        </VStack>
                        <Icon icon={FiChevronRight} size="sm" color="secondary" />
                      </HStack>
                    }
                  />
                );
              })}
            </List>
          </Card>
        )}
      </VStack>
    </PageFrame>
  );
}
