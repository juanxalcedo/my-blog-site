import PageFrame from "@/components/PageFrame";
import { VStack } from "@astryxdesign/core/Layout";
import { Center } from "@astryxdesign/core/Center";
import { Card } from "@astryxdesign/core/Card";
import { Heading, Text } from "@astryxdesign/core/Text";

// A narrow, centered card inside the normal page frame. Used by the sign-in,
// sign-up, password and email-confirmation pages so they all look the same.
export default function AuthCard({ title, description, footer, children }) {
  return (
    <PageFrame>
      <Center paddingBlock={10}>
        <VStack gap={4} width="100%" maxWidth={400}>
          <Card padding={6}>
            <VStack gap={5}>
              {(title || description) && (
                <VStack gap={2}>
                  {title && (
                    <Heading level={1} justify="center">
                      {title}
                    </Heading>
                  )}
                  {description && (
                    <Text color="secondary" display="block" justify="center">
                      {description}
                    </Text>
                  )}
                </VStack>
              )}
              {children}
            </VStack>
          </Card>
          {footer && (
            <Text type="supporting" color="secondary" display="block" justify="center">
              {footer}
            </Text>
          )}
        </VStack>
      </Center>
    </PageFrame>
  );
}
