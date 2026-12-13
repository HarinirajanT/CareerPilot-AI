export default function TakeOff() {
  return (
    <div className="sky fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden text-white" role="status">
      <div className="stars absolute inset-0" aria-hidden="true" />
      <svg viewBox="-32 -26 60 52" className="takeoff h-24 w-28" aria-hidden="true">
        <path d="M26 0 L4 -5 L-8 -24 L-15 -24 L-8 -5 L-20 -4 L-26 -12 L-31 -12 L-27 0 L-31 12 L-26 12 L-20 4 L-8 5 L-15 24 L-8 24 L4 5 Z" fill="#fff" />
      </svg>
      <p className="relative mt-8 font-display text-3xl font-bold">Taking off</p>
      <p className="relative mt-1 text-white/80">Reading the job and comparing your skills.</p>
    </div>
  );
}
