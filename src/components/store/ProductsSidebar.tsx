import {
  ProductSidebarFilters,
  type CategoryTreeItem,
} from './ProductFilterControls';

export type { CategoryTreeItem };

export interface ProductsSidebarProps {
  categories: CategoryTreeItem[];
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
}

export function ProductsSidebar(props: ProductsSidebarProps) {
  return <ProductSidebarFilters {...props} />;
}
