/** Lightweight static background — no canvas, no rAF loops */
export function LightBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[#050508]" />
      <div
        className="absolute -top-32 left-1/4 w-[min(480px,80vw)] h-[min(480px,80vw)] rounded-full opacity-40"
        style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-32 right-1/4 w-[min(400px,70vw)] h-[min(400px,70vw)] rounded-full opacity-40"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)' }}
      />
    </div>
  );
}
