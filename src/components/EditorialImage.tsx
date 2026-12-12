import { useState } from 'react';
import { Mountain } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  loading?: 'eager' | 'lazy';
  label?: string;
}

export default function EditorialImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  objectPosition = 'center center',
  loading = 'lazy',
  label,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-hero-bg via-ink to-canvas-secondary ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-canvas/70"
      >
        <Mountain className="w-6 h-6 text-bronze" strokeWidth={1.25} />
        {label && (
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-canvas/60">
            {label}
          </span>
        )}
      </div>

      {!failed && (
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          style={{ objectPosition }}
          className={`relative z-10 w-full h-full object-cover ${imgClassName}`}
        />
      )}
    </div>
  );
}
