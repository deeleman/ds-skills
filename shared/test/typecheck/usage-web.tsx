// Type-level checks for the web components: valid token props compile,
// invalid ones are rejected.
import { Box, Column, Flex, Row, Text } from "./components/web/index.ts";

export const valid = (
  <Column as="main" padding="lg" gap="md" bg="neutralDefault">
    <Row align="center" justify="between" paddingX="xl" radius="md" elevation="raised" borderColor="neutralStrong">
      <Text as="h1" variant="titleLg" color="primary">Fresh beans</Text>
      <Text variant="bodySm" color="inverseSecondary" truncate>Roasted this week</Text>
    </Row>
    <Box as="a" href="/shop" bg="brandStrong" width="controlMd" onClick={() => undefined} />
    <Flex wrap grow inline direction="rowReverse" gap="2xl" />
  </Column>
);

// @ts-expect-error: a misspelt background token
export const badBg = <Box bg="neutralDefualt" />;
// @ts-expect-error: raw lengths are not space tokens
export const badSpace = <Box padding="16px" />;
// @ts-expect-error: text colours are semantic text tokens, not primitives
export const badColor = <Text color="gray.100" />;
// @ts-expect-error: an unknown Text Variant
export const badVariant = <Text variant="hugeXl" />;
// @ts-expect-error: anchor-only attributes need as="a"
export const badAttribute = <Box href="/shop" />;
