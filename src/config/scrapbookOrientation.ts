/* True when the photograph is landscape (wider than tall). Used to pick a
   readable mobile layout without stretching or cropping photos. */
export const scrapbookLandscape: Record<string, boolean> = {
  'page-01.webp': true,
  'page-02.webp': true,
  'page-03.webp': true,
  'page-04.webp': true,
  'page-05.webp': true,
  'page-06.webp': false,
  'page-07.webp': false,
  'page-08.webp': true,
  'page-09.webp': false,
  'page-10.webp': true,
  'page-11.webp': true,
  'page-12.webp': true,
  'page-13.webp': true,
  'page-14.webp': true,
  'page-15.webp': true,
  'page-16.webp': true,
  'page-17.webp': false,
  'page-18.webp': true,
  'page-19.webp': true,
  'page-21.webp': true,
  'page-22.webp': false,
  'page-23.webp': true,
  'page-24.webp': true,
  'page-25.webp': true,
  'page-26.webp': true,
};

export const isScrapbookPhotoLandscape = (photo: string): boolean => {
  const name = photo.split('/').pop() ?? photo;
  return scrapbookLandscape[name] ?? true;
};
