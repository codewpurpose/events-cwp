/** Every page on the site. Links use these paths so a rename only happens here. */
export const ROUTES = {
  home: '/',
  events: '/events',
  hackathon: '/hackathon',
  register: '/hackathon/register',
  gallery: '/gallery',
  community: '/community',
} as const

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]

/** Pages listed in the main navigation, in order. */
export const NAV_LINKS: readonly { readonly to: RoutePath; readonly label: string }[] = [
  { to: ROUTES.events, label: 'Events' },
  { to: ROUTES.hackathon, label: 'Hackathon' },
  { to: ROUTES.gallery, label: 'Gallery' },
  { to: ROUTES.community, label: 'Community' },
]
