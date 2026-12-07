// The slice of react-native's API the theme runtime uses, so the runtime can
// be type-checked here without installing React Native.
declare module "react-native" {
  export const Appearance: {
    getColorScheme(): "light" | "dark" | null | undefined;
    addChangeListener(listener: () => void): { remove(): void };
  };
  export const Platform: { OS: "ios" | "android" | "web" | "windows" | "macos" };
  export const StyleSheet: { hairlineWidth: number };
}
