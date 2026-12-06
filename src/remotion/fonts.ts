import "@fontsource-variable/inter";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/roboto";

export const FONT_LIBRARY = [
  { id: "inter-variable", family: "Inter Variable", package: "@fontsource-variable/inter", license: "OFL-1.1", weights: "100–900", subsets: ["latin", "cyrillic", "latin-ext", "cyrillic-ext"] },
  { id: "montserrat-variable", family: "Montserrat Variable", package: "@fontsource-variable/montserrat", license: "OFL-1.1", weights: "100–900", subsets: ["latin", "cyrillic", "latin-ext", "cyrillic-ext"] },
  { id: "space-grotesk-variable", family: "Space Grotesk Variable", package: "@fontsource-variable/space-grotesk", license: "OFL-1.1", weights: "300–700", subsets: ["latin", "latin-ext"] },
  { id: "roboto-variable", family: "Roboto Variable", package: "@fontsource-variable/roboto", license: "OFL-1.1", weights: "100–900", subsets: ["latin", "cyrillic", "latin-ext", "cyrillic-ext"] }
] as const;

export type FontId = (typeof FONT_LIBRARY)[number]["id"];
export function getFont(id: FontId) {
  return FONT_LIBRARY.find((font) => font.id === id)!;
}