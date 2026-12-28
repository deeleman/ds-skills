// Type-level checks for the React Native components.
import { Box, Column, Row, Text } from "./components/native/index.js";

export const valid = (
  <Column padding="lg" gap="md" bg="neutralDefault" testID="screen">
    <Row align="center" justify="between" radius="md" elevation="overlay" borderWidth="hairline">
      <Text variant="titleMd" color="brand" truncate>Fresh beans</Text>
    </Row>
    <Box borderSide="top" borderColor="neutralSubtle" width="full" grow />
    <Text paddingX="md" color="secondary">Padded</Text>
  </Column>
);

// @ts-expect-error: a misspelt space token
export const badSpace = <Box margin="medium" />;
// @ts-expect-error: an unknown text colour
export const badColor = <Text color="pink" />;
// @ts-expect-error: no free-form style
export const badStyle = <Box style={{ flex: 1 }} />;
// @ts-expect-error: Text takes no style either
export const badTextStyle = <Text style={{ color: "red" }} />;
// @ts-expect-error: nor do the layout components
export const badRowStyle = <Row style={{ gap: 5 }} />;
// @ts-expect-error: no className, which NativeWind adds to View
export const badClassName = <Column className="p-4" />;
