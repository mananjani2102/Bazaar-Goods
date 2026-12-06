import { Badge, type BadgeSize } from '@/components/ui/Badge';

export interface ProductStockBadgeProps {
  stock: number;
  size?: BadgeSize;
}

export function ProductStockBadge({
  stock,
  size = 'sm',
}: ProductStockBadgeProps) {
  if (stock <= 0) {
    return (
      <Badge variant="danger" size={size}>
        Out of stock
      </Badge>
    );
  }
  if (stock <= 5) {
    return (
      <Badge variant="warning" size={size}>
        Only {stock} left
      </Badge>
    );
  }
  return (
    <Badge variant="success" size={size}>
      In stock
    </Badge>
  );
}
