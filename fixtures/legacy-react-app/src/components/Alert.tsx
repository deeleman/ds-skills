import type { ReactNode } from "react";

type Tone = "info" | "success" | "warning" | "error";

const tones: Record<Tone, { bg: string; border: string; text: string }> = {
  info: { bg: "#E8F0FE", border: "#1a73e8", text: "#174EA6" },
  success: { bg: "#E6F4EA", border: "#1e8e3e", text: "#0D652D" },
  warning: { bg: "#FEF7E0", border: "#F9AB00", text: "#8a5a00" },
  error: { bg: "#FCE8E6", border: "#D93025", text: "#A50E0E" },
};

export function Alert({ tone, children }: { tone: Tone; children: ReactNode }) {
  const colors = tones[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      style={{
        padding: "12px 14px",
        marginBottom: 16,
        borderLeft: `4px solid ${colors.border}`,
        borderRadius: 4,
        background: colors.bg,
        color: colors.text,
        fontSize: 14,
      }}
    >
      {children}
    </div>
  );
}
