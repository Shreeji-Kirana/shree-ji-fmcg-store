export const paths = {
  store: '/',
  checkout: '/checkout',
  delivery: '/delivery',
} as const;

export type AppPath = (typeof paths)[keyof typeof paths];
