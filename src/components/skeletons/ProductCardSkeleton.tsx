import {Card} from '../ui/Card';
import {SkeletonBox} from './SkeletonBox';
import {SkeletonText} from './SkeletonText';

export function ProductCardSkeleton() {
  return (
    <Card className="min-w-0">
      <SkeletonBox className="aspect-square rounded-none" />
      <div className="space-y-3 p-3">
        <SkeletonText lines={2} />
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBox className="h-5 w-20" />
            <SkeletonBox className="h-2.5 w-16" />
          </div>
          <SkeletonBox className="h-9 w-9 rounded-lg" />
        </div>
      </div>
    </Card>
  );
}
