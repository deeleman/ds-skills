// The slice of react-native's API the theme runtime and components use, so
// they can be type-checked here without installing React Native.
declare module "react-native" {
  import type { ComponentType, ReactNode } from "react";

  export const Appearance: {
    getColorScheme(): "light" | "dark" | null | undefined;
    addChangeListener(listener: () => void): { remove(): void };
  };
  export const Platform: { OS: "ios" | "android" | "web" | "windows" | "macos" };
  export const StyleSheet: { hairlineWidth: number };

  type Falsy = false | null | undefined;
  export type StyleProp<T> = T | Falsy | readonly StyleProp<T>[];

  export interface ViewStyle {
    [property: string]: unknown;
    alignItems?: "flex-start" | "center" | "flex-end" | "stretch" | "baseline";
    justifyContent?: "flex-start" | "center" | "flex-end" | "space-between" | "space-around" | "space-evenly";
    flexDirection?: "row" | "column" | "row-reverse" | "column-reverse";
    flexWrap?: "wrap" | "nowrap";
    flexGrow?: number;
  }
  export interface TextStyle extends ViewStyle {
    color?: string;
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: "normal" | "bold" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900";
    lineHeight?: number;
    letterSpacing?: number;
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
  export const Pressable: ComponentType<PressableProps>;
  export const View: ComponentType<ViewProps>;
  export const Text: ComponentType<TextProps>;
}
