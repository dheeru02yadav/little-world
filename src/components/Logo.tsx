const COLORS = ['#ff7b7b', '#ffcf4a', '#7cc68a', '#5bb8e8', '#b48ce8'];

/** The rainbow bubble-letter LITTLE WORLD logo (brand stays in English). */
export function Logo({ className = '' }: { className?: string }) {
  const row = (word: string, offset: number) => (
    <div className="flex justify-center">
      {word.split('').map((ch, i) => (
        <span key={i} className="inline-block anim-wobble" style={{ color: COLORS[(i + offset) % COLORS.length], animationDelay: `${(i + offset) * 0.15}s`, animationDuration: '3.4s' }}>{ch}</span>
      ))}
    </div>
  );
  return (
    <div dir="ltr" lang="en" aria-label="Little World" className={`font-[Fredoka] font-bold leading-[0.95] tracking-wide text-outline select-none ${className}`}
      style={{ WebkitTextStroke: '0.07em #5b3a29', textShadow: '0 0.06em 0 #fff, 0 0.12em 0 rgba(91,58,41,0.25)' }}>
      {row('LITTLE', 0)}
      {row('WORLD', 2)}
    </div>
  );
}
