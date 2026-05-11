export const paths = {
  store: '/',
  category: (slug: string) => `/category/${slug}`,
  cart: '/cart',
  checkout: '/checkout',
} as const;

export type AppPath = (typeof paths)[keyof typeof paths];
