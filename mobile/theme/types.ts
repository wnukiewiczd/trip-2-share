export type ThemeMode = "light" | "dark" | "auto";

export const defaultThemeMode: ThemeMode = "auto";

export type ThemePallete = {
  primary: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  background: string;
  text: string;
  textSecondary: string;
  placeholder: string;
  border: string;
  error: string;
  onError: string;
  success: string;
  warning: string;
  danger: string;
  disabled: string;
};
