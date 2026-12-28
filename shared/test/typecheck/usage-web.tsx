// Type-level checks for the web components: valid token props compile,
// invalid ones are rejected.
import { Box, Column, Flex, Row, Text } from "./components/web/index.ts";
import { useTheme } from "./theme/index.ts";

export const valid = (
  <Column as="main" padding="lg" gap="md" bg="neutralDefault">
    <Row align="center" justify="between" paddingX="xl" radius="md" elevation="raised" borderColor="neutralStrong">
      <Text as="h1" variant="titleLg" color="primary">Fresh beans</Text>
      <Text variant="bodySm" color="inverseSecondary" truncate>Roasted this week</Text>
    </Row>
    <Box as="a" href="/shop" bg="brandStrong" width="controlMd" onClick={() => undefined} />
    <Flex wrap inline direction="rowReverse" gap="2xl" />
    <Box as="hr" borderSide="bottom" borderWidth="hairline" borderColor="neutral" width="full" />
    <Box bg="raised" grow shrink={false} maxWidth="full" />
    <Text as="p" paddingY="sm" color="secondary">Padded text</Text>
    <Row as="ul" gap="sm"><li>One</li></Row>
    <Box as="button" type="button" bg="brandStrong" states={{ hover: { bg: "brandPressed", elevation: "raised" }, open: { borderColor: "neutralStrong" }, focusVisible: { ring: true }, selected: { bg: "brandWeak" }, pressed: {}, disabled: { bg: "disabled" } }} />
    <Text as="a" href="/shop" color="link" underline={false} states={{ hover: { underline: true }, selected: { color: "primary" }, pressed: { color: "linkPressed" } }}>Shop</Text>
    <Row states={{ hover: { bg: "neutralSubtle" } }} />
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
// @ts-expect-error: Column with `as` still checks token props
export const badAs = <Column as="section" bg="white" />;
// @ts-expect-error: Row with `as` still checks the element's own attributes
export const badRowAttribute = <Row as="ul" href="/shop" />;
// @ts-expect-error: a misspelt token inside a state
export const badStateToken = <Box states={{ hover: { bg: "brandHover" } }} />;
// @ts-expect-error: states cannot change spacing
export const badStateProp = <Box states={{ hover: { padding: "lg" } }} />;
// @ts-expect-error: only focusVisible draws the ring
export const badStateRing = <Box states={{ hover: { ring: true } }} />;
// @ts-expect-error: a Text state changes colour and underline only
export const badTextStateBg = <Text states={{ hover: { bg: "brandPressed" } }} />;
// @ts-expect-error: a misspelt text colour inside a state
export const badTextStateColor = <Text states={{ hover: { color: "onBrnad" } }} />;
// @ts-expect-error: text colour goes on Text, not on Box states
export const badBoxStateColor = <Box states={{ hover: { color: "onBrand" } }} />;
// @ts-expect-error: no free-form style
export const badStyle = <Box style={{ padding: 13 }} />;
// @ts-expect-error: no className
export const badClassName = <Box as="section" className="card" />;
// @ts-expect-error: Text takes no style either
export const badTextStyle = <Text as="p" style={{ color: "red" }} />;
// @ts-expect-error: nor a className
export const badTextClassName = <Text className="lead" />;
// @ts-expect-error: nor do the layout components
export const badRowStyle = <Row as="ul" style={{ gap: 5 }} />;
// @ts-expect-error: nor a className
export const badColumnClassName = <Column className="stack" />;
const passedOn = { id: "card", className: "card" };
// @ts-expect-error: spreading props that hold a className is caught too
export const badSpread = <Box {...passedOn} />;

// Theme values have the type their token resolves to, so they need no cast.
export function ThemedElement() {
  const { semantic, component } = useTheme();
  const { fontSize, lineHeight, fontWeight } = semantic.textVariant.body.md;
  return <p style={{ color: semantic.text.primary, padding: component.card.paddingX, boxShadow: semantic.elevation.raised.web, fontSize, fontWeight, lineHeight: `${lineHeight}px` }} />;
}
export function BadThemedElement() {
  const { semantic } = useTheme();
  // @ts-expect-error: elevation holds a value per platform, not a string
  return <p style={{ boxShadow: semantic.elevation.raised }} />;
}
