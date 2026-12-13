const COLORS = ["#ffc857", "#ffb38a", "#1f8a68", "#2c4a8a", "#c98a96"];

/** A burst of paper pieces. Give it a new key to fire it again. */
export default function Confetti({ pieces = 60 }: { pieces?: number }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {Array.from({ length: pieces }, (_, i) => (
        <span key={i} className="confetti" style={{
          left: `${(i * 37) % 100}%`,
          background: COLORS[i % COLORS.length],
          animationDelay: `${(i % 12) * 0.05}s`,
          animationDuration: `${1.6 + (i % 7) * 0.2}s`,
        }} />
      ))}
    </div>
  );
}
