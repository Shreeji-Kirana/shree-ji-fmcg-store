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
      <div className={`flex items-center justify-center bg-primary-50 ${className}`} aria-hidden="true">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-primary-200 bg-white text-center text-xs font-black uppercase tracking-widest text-primary-700 shadow-sm">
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
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setDidFail(true)}
    />
  );
}
