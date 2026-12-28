// Type-level checks for the web components: valid token props compile,
// invalid ones are rejected.
import { createRef } from "react";
import { Box, Column, Flex, Row, Text, TextInput } from "./components/web/index.ts";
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
    <Box as="header" position="sticky" top="none" zIndex="sticky" transition="fast" overflow="hidden" />
    <Box position="absolute" top="full" right="-xs" transition={{ duration: "slow", easing: "exit" }} />
    <Flex direction={{ base: "column", desktop: "row" }} gap={{ base: "sm", desktop: "xl" }} align={{ base: "stretch", desktop: "center" }} />
    <Text variant={{ base: "titleMd", desktop: "titleLg" }} align={{ base: "center", desktop: "start" }} hide={{ base: true, desktop: false }} transition="fast">Wide</Text>
    <TextInput type="email" name="email" placeholder="Email" height="controlMd" paddingX="md" borderColor="neutralStrong" placeholderColor="secondary" states={{ focusVisible: { ring: true }, disabled: { bg: "disabled", color: "disabled" } }} onChange={(event) => event.currentTarget.value} />
    <TextInput as="textarea" rows={4} variant="bodyLg" animation="fadeIn" />
    <Box container grow><Flex direction={{ base: "column", containerMd: "row" }} padding={{ base: "md", desktop: "lg", containerLg: "xl" }} hide={{ base: false, containerSm: true }} /></Box>
    <Box as="dialog" backdrop="scrim" animation={{ name: "scaleIn", duration: "slow", easing: "standard" }} />
    <Row animation="spin" />
  </Column>
);

// @ts-expect-error: not a preset
export const badAnimation = <Box animation="wobble" />;
// @ts-expect-error: a loop's timing is fixed
export const badLoopTiming = <Box animation={{ name: "spin", duration: "slow" }} />;
// @ts-expect-error: an entrance takes duration tokens
export const badAnimationDuration = <Box animation={{ name: "fadeIn", duration: "200ms" }} />;
// @ts-expect-error: a container width the project does not have
export const badContainerKey = <Box padding={{ base: "md", containerXl: "sm" }} />;
// @ts-expect-error: a misspelt overlay token
export const badBackdrop = <Box as="dialog" backdrop="scrm" />;
// @ts-expect-error: a text field is no container
export const badInputContainer = <TextInput container />;
// @ts-expect-error: a breakpoint the project does not have
export const badBreakpoint = <Box padding={{ base: "md", watch: "sm" }} />;
// @ts-expect-error: a misspelt token at a breakpoint
export const badBreakpointToken = <Box padding={{ base: "md", desktop: "huge" }} />;
// @ts-expect-error: base is what applies below the first breakpoint
export const badNoBase = <Box padding={{ desktop: "md" }} />;
// @ts-expect-error: raw offsets are not space tokens
export const badOffset = <Box position="absolute" top={-4} />;
// @ts-expect-error: raw layers are not zIndex tokens
export const badLayer = <Box zIndex={999} />;
// @ts-expect-error: a transition takes duration tokens
export const badTransition = <Box transition="200ms" />;
// @ts-expect-error: a misspelt placeholder colour
export const badPlaceholder = <TextInput placeholderColor="gray" />;
// @ts-expect-error: rows needs as="textarea"
export const badRows = <TextInput rows={4} />;
// @ts-expect-error: TextInput takes no style either
export const badInputStyle = <TextInput style={{ color: "red" }} />;

// Refs have the type of the element `as` names.
const button = createRef<HTMLButtonElement>();
const div = createRef<HTMLDivElement>();
export const refs = [
  <Box ref={div} />, <Box as="button" ref={button} />, <Row as="button" ref={button} />, <Column ref={div} />, <Flex ref={div} />,
  <Text as="p" ref={createRef<HTMLParagraphElement>()} />, <TextInput ref={createRef<HTMLInputElement>()} />, <TextInput as="textarea" ref={createRef<HTMLTextAreaElement>()} />,
];
// @ts-expect-error: a div is not a button
export const badRef = <Box ref={button} />;
// @ts-expect-error: a ul is not one either
export const badAsRef = <Row as="ul" ref={button} />;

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
