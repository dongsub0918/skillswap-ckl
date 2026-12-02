import { MD3LightTheme, type MD3Theme } from 'react-native-paper';

// "Design for the back of the room": larger type and high-contrast colors.
export const theme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#0F766E',
    secondary: '#F59E0B',
  },
  fonts: {
    ...MD3LightTheme.fonts,
    bodyLarge: { ...MD3LightTheme.fonts.bodyLarge, fontSize: 18, lineHeight: 26 },
    bodyMedium: { ...MD3LightTheme.fonts.bodyMedium, fontSize: 16, lineHeight: 24 },
    titleLarge: { ...MD3LightTheme.fonts.titleLarge, fontSize: 26, lineHeight: 32 },
  },
};
