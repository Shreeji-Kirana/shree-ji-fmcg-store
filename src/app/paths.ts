export const paths = {
  store: '/',
  cart: '/cart',
  checkout: '/checkout',
} as const;

export type AppPath = (typeof paths)[keyof typeof paths];
