import { getImage } from 'astro:assets';
import coupleWedding from '../assets/photos/couple-wedding.jpg';
import coupleReception from '../assets/photos/couple-reception.jpg';
import jasmine from '../assets/photos/jasmine.jpg';
import kuthuvilakku from '../assets/photos/kuthuvilakku.jpg';
import silkRed from '../assets/textures/silk-red.jpg';
import brocadeGreen from '../assets/textures/brocade-green.jpg';
import goldLeaf from '../assets/textures/gold-leaf.jpg';
import bokehGold from '../assets/textures/bokeh-gold.jpg';
import type { Theme } from '../content/invites';

export const couplePhotos = { wedding: coupleWedding, reception: coupleReception };
export const closingPhotos = { jasmine, kuthuvilakku, bokeh: bokehGold };

/** Optimised CSS background URLs (textures are decorative, so plain webp at a fixed width). */
export async function textureUrls(theme: Theme) {
  const [silk, leaf, bokeh] = await Promise.all([
    getImage({ src: theme === 'red' ? silkRed : brocadeGreen, width: 1100, format: 'webp', quality: 72 }),
    getImage({ src: goldLeaf, width: 640, format: 'webp', quality: 70 }),
    getImage({ src: bokehGold, width: 1000, format: 'webp', quality: 68 }),
  ]);
  return { silk: silk.src, goldLeaf: leaf.src, bokeh: bokeh.src };
}
