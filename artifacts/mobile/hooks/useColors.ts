import colors from '@/constants/colors';

/**
 * Returns the EcoHoops dark design tokens.
 *
 * The app is intentionally always dark — matching the ecohoops.ca
 * visual identity (dark navy + steel blue). Device light/dark preference
 * is ignored so the brand is consistent for every user.
 */
export function useColors() {
  return { ...colors.dark, radius: colors.radius };
}
