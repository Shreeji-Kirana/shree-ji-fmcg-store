import {useEffect, useState} from 'react';

interface ProductImageProps {
  src?: string;
  alt: string;
  label: string;
  className?: string;
}

export function ProductImage({src, alt, label, className = ''}: ProductImageProps) {
  const [didFail, setDidFail] = useState(false);

  useEffect(() => {
    setDidFail(false);
  }, [src]);

  if (!src || didFail) {
    return (
      <div
        className={`flex items-center justify-center bg-accent-100 ${className}`}
        style={{width: '100%', height: '100%', objectFit: 'contain'}}
        aria-hidden="true"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-button border border-primary-200 bg-surface text-center text-xs font-black uppercase text-primary-700 shadow-sm">
          {label.slice(0, 2)}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={{width: '100%', height: '100%', objectFit: 'contain'}}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setDidFail(true)}
    />
  );
}
