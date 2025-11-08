import { ClothingType, Material, Season } from './types';

export const CLOTHING_TYPES: ClothingType[] = Object.values(ClothingType);
export const MATERIALS: Material[] = Object.values(Material);
export const SEASONS: Season[] = Object.values(Season);
export const STYLES: string[] = ['Klassiek', 'Bohemian', 'Streetwear', 'Minimalistisch', 'Sportief', 'Zakelijk Casual'];


export const MOCK_WEATHER: { [key: string]: { temp: number, condition: string, precipitationChance: number, wind: number } } = {
  sunny: { temp: 24, condition: 'Zonnig', precipitationChance: 5, wind: 10 },
  cloudy: { temp: 18, condition: 'Bewolkt', precipitationChance: 20, wind: 15 },
  rainy: { temp: 14, condition: 'Regenachtig', precipitationChance: 80, wind: 25 },
  cold: { temp: 5, condition: 'Koud en helder', precipitationChance: 10, wind: 20 },
};
