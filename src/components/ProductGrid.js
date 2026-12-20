import { VStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Skeleton } from "@astryxdesign/core/Skeleton";

// Shared by the homepage and the shop page so record grids look the same.

// Responsive grid: as many columns as fit (at least 220px each), up to 4.
export function ProductGrid({ children }) {
  return (
    <Grid columns={{ minWidth: 220, max: 4 }} gap={6}>
      {children}
    </Grid>
  );
}

// Grey placeholder cards in the same shape as ProductCard, shown while loading.
export function ProductGridSkeleton({ count = 8 }) {
  return (
    <ProductGrid>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} padding={0}>
          <VStack gap={0}>
            <AspectRatio ratio={1}>
              <Skeleton radius="none" index={i} />
            </AspectRatio>
            <VStack gap={2} padding={4}>
              <Skeleton height={12} width="50%" index={i} />
              <Skeleton height={18} width="80%" index={i} />
              <Skeleton height={20} width="30%" index={i} />
            </VStack>
          </VStack>
        </Card>
      ))}
    </ProductGrid>
  );
}
