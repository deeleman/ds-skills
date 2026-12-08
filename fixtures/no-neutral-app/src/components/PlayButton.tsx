export function PlayButton({ onPress }: { onPress: () => void }) {
  return (
    <button
      onClick={onPress}
      style={{ background: "#F25F4C", color: "#fff", border: "2px solid #000", borderRadius: 12, padding: "12px 20px" }}
    >
      Play
    </button>
  );
}
