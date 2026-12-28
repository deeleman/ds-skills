// The slice of react-native's API the theme runtime and components use, so
// they can be type-checked here without installing React Native.
declare module "react-native" {
  import type { Component, ComponentType, ReactNode } from "react";

  export const Appearance: {
    getColorScheme(): "light" | "dark" | null | undefined;
    addChangeListener(listener: () => void): { remove(): void };
  };
  export const Platform: { OS: "ios" | "android" | "web" | "windows" | "macos" };
  export const StyleSheet: { hairlineWidth: number; create<T extends Record<string, ViewStyle | TextStyle>>(styles: T): T };

  type Falsy = false | null | undefined;
  export type StyleProp<T> = T | Falsy | readonly StyleProp<T>[];

  export interface ViewStyle {
    [property: string]: unknown;
    alignItems?: "flex-start" | "center" | "flex-end" | "stretch" | "baseline";
    justifyContent?: "flex-start" | "center" | "flex-end" | "space-between" | "space-around" | "space-evenly";
    flexDirection?: "row" | "column" | "row-reverse" | "column-reverse";
    flexWrap?: "wrap" | "nowrap";
    flexGrow?: number;
    flex?: number;
    position?: "absolute" | "relative";
    top?: number;
    right?: number;
    zIndex?: number;
    gap?: number;
    padding?: number;
    paddingHorizontal?: number;
    paddingVertical?: number;
    margin?: number;
    height?: number;
    minWidth?: number;
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
    borderRadius?: number;
    shadowColor?: string;
    shadowOpacity?: number;
    shadowRadius?: number;
    elevation?: number;
  }
  export interface TextStyle extends ViewStyle {
    color?: string;
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: "normal" | "bold" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900";
    lineHeight?: number;
    letterSpacing?: number;
    textDecorationLine?: "none" | "underline" | "line-through" | "underline line-through";
    textAlign?: "auto" | "left" | "right" | "center" | "justify";
  }
  export interface ViewProps {
    style?: StyleProp<ViewStyle>;
    children?: ReactNode;
    testID?: string;
    accessibilityLabel?: string;
    accessibilityRole?: "button" | "header" | "link";
  }
  export interface PressableProps extends Omit<ViewProps, "children" | "style"> {
    children?: ReactNode | ((state: { pressed: boolean }) => ReactNode);
    disabled?: boolean;
    onPress?: () => void;
  }
  export interface TextProps {
    style?: StyleProp<TextStyle>;
    children?: ReactNode;
    numberOfLines?: number;
    ellipsizeMode?: "head" | "middle" | "tail" | "clip";
    testID?: string;
    accessibilityRole?: "button" | "header" | "link";
  }
  export interface TextInputProps {
    style?: StyleProp<TextStyle>;
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
    placeholderTextColor?: string;
    accessibilityLabel?: string;
    editable?: boolean;
    onFocus?: () => void;
    onBlur?: () => void;
    multiline?: boolean;
  }
  export interface ScrollViewProps extends ViewProps {
    contentContainerStyle?: StyleProp<ViewStyle>;
  }
  export interface FlatListProps<Item> extends ScrollViewProps {
    data: readonly Item[];
    keyExtractor?: (item: Item) => string;
    renderItem: (info: { item: Item }) => ReactNode;
  }
  export class TextInput extends Component<TextInputProps> { focus(): void; blur(): void; clear(): void }
  export const ScrollView: ComponentType<ScrollViewProps>;
  export function FlatList<Item>(props: FlatListProps<Item>): ReactNode;
  export const Pressable: ComponentType<PressableProps>;
  export class View extends Component<ViewProps> { focus(): void; measure(callback: (x: number, y: number, width: number, height: number) => void): void }
  export class Text extends Component<TextProps> { focus(): void }
}
