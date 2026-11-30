export interface City {
  id: string;
  name: string;
  slug: string;
  state?: string;
  image?: string;
  isActive: boolean;
  _count?: {
    restaurants: number;
  };
}

export interface MenuItemVariant {
  id: string;
  name: string;
  price: number;
  isDefault: boolean;
}

export interface MenuItemAddon {
  id: string;
  name: string;
  price: number;
  isVeg: boolean;
  isAvailable: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  image?: string;
  isVeg: boolean;
  isSpecial: boolean;
  isDiet: boolean;
  isAvailable: boolean;
  calories?: number;
  prepTimeMinutes?: number;
  categoryId: string;
  variants?: MenuItemVariant[];
  addons?: MenuItemAddon[];
  category?: MenuCategory;
}

export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  sortOrder: number;
  items?: MenuItem[];
}

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  tagline?: string;
  description?: string;
  cityName: string;
  address?: string;
  phone?: string;
  email?: string;
  logo?: string;
  coverImage?: string;
  cuisines?: string;
  rating?: number;
  city?: City;
  categories?: MenuCategory[];
  items?: MenuItem[];
  stats?: {
    totalItems: number;
    specialItems: number;
    dietItems: number;
  };
}

export interface CartItem {
  id: string; // unique item cart key (item.id + variantId + selectedAddonIds)
  menuItemId: string;
  name: string;
  image?: string;
  isVeg: boolean;
  basePrice: number;
  variant?: MenuItemVariant;
  selectedAddons: MenuItemAddon[];
  specialInstructions?: string;
  quantity: number;
  totalPrice: number;
}
