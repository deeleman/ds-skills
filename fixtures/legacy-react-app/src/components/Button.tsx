import type { CSSProperties, ReactNode } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";

const base: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "10px 18px",
  borderRadius: 6,
  fontSize: 14,
  fontWeight: 600,
  border: "1px solid transparent",
  cursor: "pointer",
  transition: "background-color 150ms ease-in-out",
};

const variants: Record<Variant, CSSProperties> = {
  primary: { background: "#2F5D50", color: "#FFFFFF" },
  secondary: { background: "#fff", color: "#2f5d50", borderColor: "#2F5D50" },
  danger: { background: "#d93025", color: "white" },
  ghost: { background: "transparent", color: "#1f2328" },
};

export function Button({
  variant = "primary",
  disabled,
  children,
  onClick,
}: {
  variant?: Variant;
  disabled?: boolean;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...base,
        ...variants[variant],
        ...(disabled ? { background: "#E5E7EB", color: "#9CA3AF", cursor: "not-allowed" } : {}),
      }}
    >
      {children}
    </button>
  );
}
