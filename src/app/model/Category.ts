export interface Category {
  id: number;
  name: string;
  products?: any[];
}

export interface CategoryDto extends Category {
  products?: Product[];
}

export interface Product {
  id: number;
  name: string;
  price: number;
  description?: string;
  image?: string;
  categoryId: number;
}
