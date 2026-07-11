export const palette = {
  indigo: { 50: '#F0F1FA', 400: '#777EB7', 600: '#565D94', 800: '#363B69' },
  sage: { 100: '#E3ECE5', 500: '#72917A', 700: '#4F6A56' },
  peach: { 100: '#F9E5DA', 500: '#C98268' },
  neutral: { 0: '#FFFFFF', 50: '#FAF8F4', 100: '#F2EFE9', 400: '#8A8985', 700: '#42444A', 900: '#17202C' },
  semantic: { success: '#3E7550', warning: '#93631F', danger: '#A34646', info: '#4E6790' },
} as const;
export const lightTheme = { background: palette.neutral[50], surface: palette.neutral[0], text: palette.neutral[900], textMuted: palette.neutral[700], primary: palette.indigo[600], secondary: palette.sage[500], border: '#DEDAD2', danger: palette.semantic.danger } as const;
export const darkTheme = { background: '#121A25', surface: '#1C2633', text: '#F5F2EC', textMuted: '#C2C4C8', primary: '#AEB4E4', secondary: '#9BBAA3', border: '#394453', danger: '#F0A2A2' } as const;
export const spacing = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64 } as const;
export const radius = { sm: 8, md: 14, lg: 20, xl: 28, full: 999 } as const;
export const typography = { family: { sans: 'Manrope', fallback: 'System' }, size: { caption: 13, body: 16, bodyLarge: 18, title: 24, display: 34 }, lineHeight: { body: 24, title: 31, display: 41 }, weight: { regular: '400', medium: '500', semibold: '600', bold: '700' } } as const;
export const motion = { duration: { instant: 0, fast: 140, normal: 240, slow: 360 }, easing: { standard: [0.2, 0, 0, 1], enter: [0, 0, 0, 1], exit: [0.3, 0, 1, 1] } } as const;
export const accessibility = { minimumTouchTarget: 44, maxTextScale: 2, reducedMotionDuration: 0, highContrastBorderWidth: 2 } as const;
export const elevation = { none: 0, card: 2, overlay: 8 } as const;
export const opacity = { disabled: 0.45, secondary: 0.72, overlay: 0.55 } as const;
export const breakpoints = { compact: 0, medium: 600, expanded: 840 } as const;
export const haptics = { selection: 'selection', confirmation: 'notificationSuccess', warning: 'notificationWarning' } as const;
export const charts = { positive: palette.sage[500], neutral: palette.indigo[400], warm: palette.peach[500], grid: '#D8D4CD' } as const;
