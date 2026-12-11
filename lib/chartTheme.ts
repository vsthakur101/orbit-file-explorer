// ECharts can't resolve CSS custom properties — its color math (gradients,
// opacity blending) needs literal values — so this mirrors the relevant
// hex values from styles/tokens.css / docs/DESIGN_SYSTEM.md §19 verbatim.
// Keep these two in sync by hand if the tokens change.
export const chartColors = {
  foreground: "#F1F5F9",
  textSecondary: "#CBD5E1",
  mutedForeground: "#8290A6",
  disabledForeground: "#526078",
  border: "#252D3B",
  divider: "#202735",
  surfaceRaised: "#171D29",
  primary: "#8B9AFF",
  accent: "#5EEAD4",
  destructive: "#FB7185",
  warning: "#FBBF24",

  fileKind: {
    folder: "#60A5FA",
    code: "#2DD4BF",
    config: "#A3E635",
    image: "#C084FC",
    video: "#F472B6",
    audio: "#818CF8",
    archive: "#FBBF24",
    document: "#CBD5E1",
    database: "#F97316",
    executable: "#FB7185",
    system: "#94A3B8",
  } as Record<string, string>,

  categorical: ["#60A5FA", "#A78BFA", "#2DD4BF", "#FBBF24", "#F472B6", "#FB923C", "#22D3EE", "#A3E635"],
};
