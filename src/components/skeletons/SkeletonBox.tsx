interface SkeletonBoxProps {
  className?: string;
}

export function SkeletonBox({className = ''}: SkeletonBoxProps) {
  return <div aria-hidden="true" className={`skeleton-shimmer rounded-xl bg-accent-200 ${className}`} />;
}
