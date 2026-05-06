import {SkeletonBox} from './SkeletonBox';

interface SkeletonTextProps {
  className?: string;
  lines?: number;
}

export function SkeletonText({className = '', lines = 1}: SkeletonTextProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({length: lines}).map((_, index) => (
        <div key={index}>
          <SkeletonBox className={`h-3.5 ${index === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full'}`} />
        </div>
      ))}
    </div>
  );
}
