import {SkeletonBox} from './SkeletonBox';

export function CategoryCardSkeleton() {
  return (
    <div className="flex shrink-0 items-center gap-3 rounded-full border border-gray-100 bg-white px-4 py-2.5 shadow-sm">
      <SkeletonBox className="h-7 w-7 rounded-full" />
      <SkeletonBox className="h-3.5 w-20 rounded-md" />
    </div>
  );
}
