export type LampColor = "amber" | "cyan" | "rose" | "mint" | "moonlight";

export interface ColorOption {
  id: LampColor;
  label: string;
  title: string;
  dotColor: string;
}

export const COLOR_OPTIONS: ColorOption[] = [
  { id: "amber", label: "Amber Light", title: "Amber (Warm)", dotColor: "#ffab3d" },
  { id: "cyan", label: "Cyan Light", title: "Cyan (Cyber)", dotColor: "#00f0ff" },
  { id: "rose", label: "Rose Light", title: "Rose (Sunset)", dotColor: "#ff3385" },
  { id: "mint", label: "Mint Light", title: "Mint (Emerald)", dotColor: "#00e676" },
  { id: "moonlight", label: "Moonlight", title: "Moonlight (Cool White)", dotColor: "#d8e5ff" },
];

export const PARTICLE_THEMES: Record<LampColor, { fill: string; glow: string }> = {
  amber: { fill: "255, 205, 120", glow: "255, 185, 80" },
  cyan: { fill: "140, 245, 255", glow: "0, 240, 255" },
  rose: { fill: "255, 160, 200", glow: "255, 51, 133" },
  mint: { fill: "160, 255, 200", glow: "0, 230, 118" },
  moonlight: { fill: "220, 235, 255", glow: "200, 220, 255" },
};
