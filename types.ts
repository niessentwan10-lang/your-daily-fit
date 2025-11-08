export enum ClothingType {
  TShirt = 'T-Shirt',
  Blouse = 'Blouse',
  Shirt = 'Overhemd',
  Sweater = 'Trui',
  Hoodie = 'Hoodie',
  Jeans = 'Jeans',
  Pants = 'Pantalon',
  Shorts = 'Korte Broek',
  Skirt = 'Rok',
  Dress = 'Jurk',
  Jacket = 'Jas',
  Blazer = 'Blazer',
  Coat = 'Mantel',
  Sneakers = 'Sneakers',
  Boots = 'Laarzen',
  FormalShoes = 'Nette Schoenen',
  Sandals = 'Sandalen',
  Accessory = 'Accessoire',
}

export enum Material {
  Cotton = 'Katoen',
  Denim = 'Denim',
  Wool = 'Wol',
  Linen = 'Linnen',
  Silk = 'Zijde',
  Polyester = 'Polyester',
  Leather = 'Leer',
  Suede = 'Suède',
  Synthetic = 'Synthetisch',
}

export enum Season {
  Summer = 'Zomer',
  Winter = 'Winter',
  SpringFall = 'Lente/Herfst',
  All = 'Alle seizoenen',
}

export interface ClothingItem {
  id: string;
  name: string;
  type: ClothingType;
  color: string;
  material: Material;
  formality: number; // 1 (casual) to 5 (formal)
  season: Season;
  imageUrl: string;
  lastWorn: string | null; // ISO date string
  styles: string[];
  status: 'in_closet' | 'in_laundry';
  wearsSinceWash: number;
}

export interface Weather {
  temp: number;
  condition: string;
  precipitationChance: number;
  wind: number;
}

export interface OutfitSuggestion {
  topwear: string | null;
  bottomwear: string | null;
  footwear: string | null;
  outerwear: string | null;
  accessory: string | null;
}

export interface FullOutfit {
  topwear: ClothingItem | null;
  bottomwear: ClothingItem | null;
  footwear: ClothingItem | null;
  outerwear: ClothingItem | null;
  accessory: ClothingItem | null;
}

export interface ShoppingSuggestion {
  itemName: string;
  brand: string;
  description: string;
  reason: string;
  deal: string;
}
