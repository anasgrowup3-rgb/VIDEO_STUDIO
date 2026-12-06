import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/roboto-mono/400.css";
import "@fontsource/roboto-mono/700.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/roboto";

export const FONT_CATALOG = [
  { id: "inter-regular", family: "Inter", weight: 400, package: "@fontsource/inter", license: "SIL Open Font License 1.1", source: "https://github.com/google/fonts/tree/main/ofl/inter", status: "bundled" },
  { id: "inter-semibold", family: "Inter", weight: 600, package: "@fontsource/inter", license: "SIL Open Font License 1.1", source: "https://github.com/google/fonts/tree/main/ofl/inter", status: "bundled" },
  { id: "inter-bold", family: "Inter", weight: 700, package: "@fontsource/inter", license: "SIL Open Font License 1.1", source: "https://github.com/google/fonts/tree/main/ofl/inter", status: "bundled" },
  { id: "roboto-mono-regular", family: "Roboto Mono", weight: 400, package: "@fontsource/roboto-mono", license: "SIL Open Font License 1.1", source: "https://github.com/google/fonts/tree/main/apache/robotomono", status: "bundled" },
  { id: "roboto-mono-bold", family: "Roboto Mono", weight: 700, package: "@fontsource/roboto-mono", license: "SIL Open Font License 1.1", source: "https://github.com/google/fonts/tree/main/ofl/robotomono", status: "bundled" }
  ,{ id: "inter-variable", family: "Inter Variable", weight: 400, package: "@fontsource-variable/inter", license: "SIL Open Font License 1.1", source: "https://github.com/rsms/inter", status: "bundled" },
  { id: "montserrat-variable", family: "Montserrat Variable", weight: 400, package: "@fontsource-variable/montserrat", license: "SIL Open Font License 1.1", source: "https://github.com/JulietaUla/Montserrat", status: "bundled" },
  { id: "space-grotesk-variable", family: "Space Grotesk Variable", weight: 400, package: "@fontsource-variable/space-grotesk", license: "SIL Open Font License 1.1", source: "https://github.com/floriankarsten/space-grotesk", status: "bundled" },
  { id: "roboto-variable", family: "Roboto Variable", weight: 400, package: "@fontsource-variable/roboto", license: "SIL Open Font License 1.1", source: "https://github.com/google/fonts/tree/main/ofl/roboto", status: "bundled" }
] as const;
