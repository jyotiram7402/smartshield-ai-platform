/**
 * Photos for the demo sites, served from the Unsplash CDN under the Unsplash
 * licence (free to use, no permission needed; credit is given in each site's footer).
 * https://unsplash.com/license
 */
export function photo(id: string, w = 800, h?: number) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=70`;
}
