import type { ReactNode } from "react";

export function Modal({ open, children }: { open: boolean; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="overlay" style={{ display: "grid", placeItems: "center" }}>
      <div
        role="dialog"
        style={{
          width: "min(480px, 92vw)",
          padding: 28,
          borderRadius: 14,
          background: "#FFFFFF",
          boxShadow: "0 24px 48px rgba(0,0,0,0.24)",
          zIndex: 1001,
        }}
      >
        {children}
      </div>
    </div>
  );
}
