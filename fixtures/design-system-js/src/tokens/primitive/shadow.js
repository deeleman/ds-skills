export const shadow = /** @type {const} */ ({
  sm: {
    web: "0 1px 2px rgba(33, 31, 27, 0.08), 0 1px 3px rgba(33, 31, 27, 0.06)",
    native: { shadowColor: "#211F1B", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  },
  md: {
    web: "0 4px 12px rgba(33, 31, 27, 0.10), 0 2px 4px rgba(33, 31, 27, 0.06)",
    native: { shadowColor: "#211F1B", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 6 },
  },
  lg: {
    web: "0 12px 32px rgba(33, 31, 27, 0.16), 0 4px 8px rgba(33, 31, 27, 0.08)",
    native: { shadowColor: "#211F1B", shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.18, shadowRadius: 32, elevation: 12 },
  },
});
