import type { ProductArtKey } from '../types/store';

export const BRAND_PHOTOS = {
  hero: '/src/assets/images/pawora_hero_studio_1798234736576.jpg',
  catWorld: '/src/assets/images/pawora_cat_world_1798234737807.jpg',
  dogWorld: '/src/assets/images/pawora_dog_world_1798234739791.jpg',
  about: '/images/pawora-about.jpg',
} as const;

export const PRODUCT_PHOTO_MAP: Partial<Record<ProductArtKey, string>> = {
  'salmon-bag': '/src/assets/images/prod_salmon_cat_food_1798234740225.jpg',
  'kitten-pouches': '/src/assets/images/prod_kitten_pouches_1798234738452.jpg',
  'tuna-can': '/src/assets/images/prod_tuna_can_1798234738629.jpg',
  'cat-treats': '/src/assets/images/prod_cat_treats_1798234740466.jpg',
  'cat-litter': '/src/assets/images/prod_cat_litter_1798234774736.jpg',
  'cat-shampoo': '/src/assets/images/prod_cat_grooming_1798234757476.jpg',
  'hairball-gel': '/src/assets/images/prod_hairball_gel_1798234773138.jpg',
  'cat-brush': '/src/assets/images/prod_cat_brush_1798234800347.jpg',
  'cat-bed': '/src/assets/images/prod_cat_bed_1798234757242.jpg',
  'feather-wand': '/src/assets/images/prod_feather_wand_1798234774899.jpg',
  'cat-collar': '/src/assets/images/prod_cat_collar_1798234775259.jpg',
  'scratch-post': '/src/assets/images/prod_scratch_post_1798234774149.jpg',
  'dog-food-bag': '/src/assets/images/prod_dog_food_bag_1798234754953.jpg',
  'dog-treats': '/src/assets/images/prod_dog_treats_1798234755186.jpg',
  'puppy-food': '/src/assets/images/prod_puppy_food_1798234755568.jpg',
  'beef-tray': '/src/assets/images/prod_beef_tray_1798234755260.jpg',
  'dog-shampoo': '/src/assets/images/prod_dog_grooming_1798234757174.jpg',
  'dental-chews': '/src/assets/images/prod_dental_chews_1798234775360.jpg',
  'flea-comb': '/src/assets/images/prod_flea_comb_1798234802187.jpg',
  'paw-balm': '/src/assets/images/prod_dog_grooming_1798234757174.jpg',
  'plush-bone': '/src/assets/images/prod_dog_toys_1798234756026.jpg',
  'feeding-bowl': '/src/assets/images/prod_dog_bowl_1798234777121.jpg',
  'bandana': '/src/assets/images/prod_paw_bandana_1798234801835.jpg',
  'dog-leash': '/src/assets/images/prod_dog_leash_1798234777502.jpg',
};

export function resolveProductPhoto(image: string | undefined, artKey: ProductArtKey): string {
  const trimmed = (image || '').trim();
  if (trimmed) return trimmed;
  return PRODUCT_PHOTO_MAP[artKey] || '';
}
