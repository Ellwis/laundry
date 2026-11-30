export interface Template {
  slug: string;
  title: string;
  category: string;
  description: string;
  basePrice: number;
  deliveryDays: number;
  image: string;
  highlights: string[];
  isPopular: boolean;
  sortOrder: number;
}

export interface Addon {
  slug: string;
  title: string;
  description: string;
  price: number;
  icon: string;
  sortOrder: number;
}
