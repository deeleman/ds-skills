// Type-level checks for the React Native components.
import { createRef } from "react";
import { Text as NativeText, TextInput as NativeTextInput, View } from "react-native";
import { Box, Column, Row, Text, TextInput } from "./components/native/index.ts";
import { useTheme } from "./theme/index.native.ts";

export const valid = (
  <Column padding="lg" gap="md" bg="neutralDefault" testID="screen">
    <Row align="center" justify="between" radius="md" elevation="overlay" borderWidth="hairline">
      <Text variant="titleMd" color="brand" truncate>Fresh beans</Text>
    </Row>
    <Box borderSide="top" borderColor="neutralSubtle" width="full" grow />
    <Text paddingX="md" color="secondary">Padded</Text>
    <Text color="link" underline>Shop</Text>
    <Box position="absolute" top="-xxs" right="-xxs" zIndex="raised" overflow="hidden" />
    <TextInput value="" onChangeText={() => undefined} placeholder="Search" placeholderColor="secondary" height="controlMd" borderColor="neutralStrong" multiline />
  </Column>
);

const view = createRef<View>();
export const refs = [<Box ref={view} />, <Row ref={view} />, <Column ref={view} />, <Text ref={createRef<NativeText>()} />, <TextInput ref={createRef<NativeTextInput>()} />];
// @ts-expect-error: a View is not a TextInput
export const badRef = <TextInput ref={view} />;
// @ts-expect-error: sticky is web only
export const badPosition = <Box position="sticky" />;
// @ts-expect-error: values per breakpoint are web only
export const badResponsive = <Box padding={{ base: "md" }} />;
// @ts-expect-error: the placeholder colour is a token
export const badPlaceholder = <TextInput placeholderTextColor="#999" />;

// @ts-expect-error: a misspelt space token
export const badSpace = <Box margin="medium" />;
// @ts-expect-error: an unknown text colour
export const badColor = <Text color="pink" />;
// @ts-expect-error: states are web only
export const badStates = <Text states={{ hover: { color: "brand" } }} />;
// @ts-expect-error: no free-form style
export const badStyle = <Box style={{ flex: 1 }} />;
// @ts-expect-error: Text takes no style either
export const badTextStyle = <Text style={{ color: "red" }} />;
// @ts-expect-error: nor do the layout components
export const badRowStyle = <Row style={{ gap: 5 }} />;
// @ts-expect-error: no className, which NativeWind adds to View
export const badClassName = <Column className="p-4" />;

// Theme values have the type their token resolves to, so they need no cast.
export function ThemedView() {
  const { primitive, semantic, component } = useTheme();
  return (
    <View
      style={{
        backgroundColor: semantic.bg.raised.default,
        borderColor: semantic.border.neutral.default,
        borderRadius: component.card.radius,
        padding: component.card.paddingX,
        gap: semantic.layout.stackGap,
        height: primitive.size.control.md,
        ...semantic.elevation.raised.native,
      }}
    >
      <NativeText style={{ color: semantic.text.primary, fontSize: component.card.text.title.fontSize }}>Fresh beans</NativeText>
    </View>
  );
}
export function BadThemedView() {
  const { semantic } = useTheme();
  // @ts-expect-error: a colour is not a length
  return <View style={{ borderRadius: semantic.bg.raised.default }} />;
}
