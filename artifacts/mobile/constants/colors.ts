/**
 * EcoHoops official brand palette — locked values from the Master Knowledge File v1.
 *
 * Locked brand colours (permanent, do not change):
 *   Navy     #003366
 *   Baby blue #97B3D2
 *   White    #FFFFFF
 *   Black    #000000
 *
 * Visual identity: bold, gritty, basketball-first, streetwear/sports editorial.
 * Direction: Nike basketball campaigns, SLAM magazine, distressed print.
 * Do NOT use: green palettes, yellow, generic corporate youth-sports design.
 *
 * The app is always dark — consistent with the ecohoops.ca dark identity.
 */

const colors = {
  light: {
    text: '#003366',
    tint: '#003366',
    background: '#EEF3F8',
    foreground: '#003366',
    card: '#FFFFFF',
    cardForeground: '#003366',
    primary: '#003366',
    primaryForeground: '#FFFFFF',
    secondary: '#D6E4F0',
    secondaryForeground: '#003366',
    muted: '#D6E4F0',
    mutedForeground: '#4A6B8A',
    accent: '#003366',
    accentForeground: '#FFFFFF',
    destructive: '#DC2626',
    destructiveForeground: '#FFFFFF',
    border: '#97B3D2',
    input: '#D6E4F0',
  },
  dark: {
    // Background: near-black navy — deeper than brand navy, keeps brand legible on top
    background: '#000D1A',
    foreground: '#FFFFFF',
    text: '#FFFFFF',
    tint: '#97B3D2',

    // Cards use the EcoHoops locked Navy
    card: '#003366',
    cardForeground: '#FFFFFF',

    // Primary interactive colour: EcoHoops Baby Blue
    primary: '#97B3D2',
    primaryForeground: '#000D1A',

    // Secondary surfaces: mid-dark between bg and card
    secondary: '#001F40',
    secondaryForeground: '#FFFFFF',

    // Muted / disabled states
    muted: '#001F40',
    mutedForeground: '#97B3D2',

    // Accent (same as primary — baby blue is the only accent in the locked palette)
    accent: '#97B3D2',
    accentForeground: '#000D1A',

    // Destructive (errors, deletes — not a brand colour)
    destructive: '#EF4444',
    destructiveForeground: '#FFFFFF',

    // Borders: subtle navy step above background
    border: '#0A3D6B',
    input: '#001F40',
  },
  radius: 10,
};

export default colors;
