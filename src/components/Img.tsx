import { useState, type ImgHTMLAttributes } from 'react';
import { emojiFor } from '../content/emoji';

/** Image with a soft illustrated fallback if the file is missing or fails to load. */
export function Img({ src, alt = '', className = '', fallback, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { fallback?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    const emo = emojiFor(src);
    if (emo && fallback !== ' ') return (
      <svg role="img" aria-label={alt} viewBox="0 0 100 100" className={`aspect-square ${className}`}>
        <text x="50" y="54" fontSize="74" textAnchor="middle" dominantBaseline="middle">{emo}</text>
      </svg>
    );
    return (
      fallback === ' ' ? <div aria-hidden className={className} /> :
      <div role="img" aria-label={alt} className={`grid place-items-center aspect-square rounded-[30%] bg-white/60 border-2 border-dashed border-ink/15 text-ink/50 font-display ${className}`}>
        <span className="text-4xl leading-none">{fallback ?? '✨'}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} draggable={false} loading="lazy" decoding="async" onError={() => setFailed(true)} className={className} {...rest} />;
}
