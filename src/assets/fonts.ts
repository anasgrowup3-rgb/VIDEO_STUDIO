import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/roboto-mono/400.css";
import "@fontsource/roboto-mono/700.css";

export const FONT_CATALOG = [
  { id: "inter-regular", family: "Inter", weight: 400, package: "@fontsource/inter", license: "SIL Open Font License 1.1", source: "https://github.com/google/fonts/tree/main/ofl/inter", status: "bundled" },
  { id: "inter-semibold", family: "Inter", weight: 600, package: "@fontsource/inter", license: "SIL Open Font License 1.1", source: "https://github.com/google/fonts/tree/main/ofl/inter", status: "bundled" },
  { id: "inter-bold", family: "Inter", weight: 700, package: "@fontsource/inter", license: "SIL Open Font License 1.1", source: "https://github.com/google/fonts/tree/main/ofl/inter", status: "bundled" },
  { id: "roboto-mono-regular", family: "Roboto Mono", weight: 400, package: "@fontsource/roboto-mono", license: "SIL Open Font License 1.1", source: "https://github.com/google/fonts/tree/main/apache/robotomono", status: "bundled" },
  { id: "roboto-mono-bold", family: "Roboto Mono", weight: 700, package: "@fontsource/roboto-mono", license: "Apache License 2.0", source: "https://github.com/google/fonts/tree/main/apache/robotomono", status: "bundled" }
] as const;
