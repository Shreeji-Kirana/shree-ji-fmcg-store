export const paths = {
  store: '/',
  checkout: '/checkout',
} as const;

export type AppPath = (typeof paths)[keyof typeof paths];
