import { neobrutalism } from '@clerk/themes';

const INK = '#111111';
const hardShadow = (offset: number) => `${offset}px ${offset}px 0 ${INK}`;

/** Clerk theme matching the site's "pop" design: thick borders, hard shadows, pink primary. */
export const clerkAppearance = {
  theme: neobrutalism,
  variables: {
    colorPrimary: '#FF6FA8',
    colorPrimaryForeground: INK,
    colorForeground: INK,
    colorMutedForeground: '#5C5648',
    colorBackground: '#FFFFFF',
    colorInput: '#FFFFFF',
    colorInputForeground: INK,
    colorDanger: '#D92D20',
    fontFamily: 'var(--font-display), system-ui, sans-serif',
    fontFamilyButtons: 'var(--font-display), system-ui, sans-serif',
    borderRadius: '0.75rem',
  },
  elements: {
    cardBox: {
      border: `2px solid ${INK}`,
      boxShadow: hardShadow(6),
      borderRadius: '1rem',
    },
    card: {
      borderRadius: '0.9rem',
    },
    formButtonPrimary: {
      fontWeight: 800,
    },
    userButtonAvatarBox: {
      width: '2.25rem',
      height: '2.25rem',
      border: `2px solid ${INK}`,
    },
    userButtonPopoverCard: {
      border: `2px solid ${INK}`,
      boxShadow: hardShadow(4),
    },
    pricingTableCard: {
      border: `2px solid ${INK}`,
      boxShadow: hardShadow(4),
      borderRadius: '1rem',
    },
  },
};
