// src/constants/colors.ts

export const light = {
  primary: "#FF714B", // main buttons, accents
  secondary: "#C71E64", // highlights, chips
  tertiary: "#4D2D8C", // headings, titles
  background: "#F2F2F2", // screen background
  surface: "#FFFFFF", // cards, sections, etc.
  text: "#111111", // main text
  muted: "#6B7280", // secondary text
  border: "#E5E7EB", // dividers, borders
};

export const dark = {
  primary: "#FF714B", // keep your brand color consistent
  secondary: "#E05284", // slightly brighter for dark bg
  tertiary: "#B39BFF", // softer violet tone
  background: "#0B0B0D", // true dark
  surface: "#1A1A1D", // card backgrounds
  text: "#F2F2F2", // white-ish readable text
  muted: "#A3A3A3", // muted gray text
  border: "#2F2F33", // subtle border lines
};

// For backward compatibility (still used in old files)
export const COLORS = light;
