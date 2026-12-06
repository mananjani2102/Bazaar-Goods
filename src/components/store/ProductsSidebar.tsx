import {
  ProductSidebarFilters,
  type SubCategoryItem,
} from './ProductFilterControls';

export type { SubCategoryItem };

export interface ProductsSidebarProps {
  categories: string[];
  subCategories: SubCategoryItem[];
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
}

export function ProductsSidebar(props: ProductsSidebarProps) {
  return <ProductSidebarFilters {...props} />;
}
