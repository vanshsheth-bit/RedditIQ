export default function Spinner({ size = 24 }: { size?: number }) {
  const px = `${size}px`;
  return (
    <div
      className="inline-block animate-spin rounded-full border-2 border-slate-300 border-t-transparent"
      style={{ width: px, height: px }}
      aria-label="Loading"
    />
  );
}
