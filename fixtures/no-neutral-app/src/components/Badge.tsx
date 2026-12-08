export function Badge({ label }: { label: string }) {
  return (
    <span style={{ background: "#FFC93C", color: "#1E3A8A", borderRadius: 999, padding: "2px 8px" }}>
      {label}
    </span>
  );
}
