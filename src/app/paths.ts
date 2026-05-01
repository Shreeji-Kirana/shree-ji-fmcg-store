export const paths = {
  store: '/',
  checkout: '/checkout',
  admin: '/admin',
  delivery: '/delivery',
} as const;

export type AppPath = (typeof paths)[keyof typeof paths];
