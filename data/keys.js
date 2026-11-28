import * as si from "simple-icons";

// Keypad keys, laid out 5 per row. Keys without an official logo show text instead.
const KEYS = [
  ["siReact", "Interfaces I build"], ["siNextdotjs", "Web apps and sites"], ["siTypescript", "Typed front ends"], ["siJavascript", "Everywhere"],
  ["siDotnet", "ASP.NET Core services"], [{ name: "C#", text: "C#", bg: "#68217A" }, "Business logic"], ["siNodedotjs", "APIs and real-time"], ["siExpress", "REST services"],
  ["siPython", "Automation and AI"], ["siFlutter", "Mobile apps"], ["siDart", "Flutter apps"], ["siLaravel", "PHP platforms"],
  [{ name: "SQL Server", text: "SQL", bg: "#A91D22" }, "ERP and payroll data"], ["siPostgresql", "Relational data"], ["siMongodb", "Document data"], ["siRedis", "Caching and queues"],
  ["siFirebase", "Mobile back ends"], ["siDocker", "Shipping to production"], ["siGit", "Version control"], ["siEspressif", "ESP32 devices"],
];

// Near-black brand colours become dark slate so the cap still reads as a key.
const capColour = (hex) => (parseInt(hex, 16) < 0x222222 ? "#1f2937" : `#${hex}`);
const isLight = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) > 160;
};

export const deckKeys = KEYS.map(([ref, note]) => {
  if (typeof ref === "object") return { ...ref, fg: "#ffffff", note };
  const icon = si[ref];
  const bg = capColour(icon.hex);
  return { name: icon.title, path: icon.path, bg, fg: isLight(bg) ? "#111827" : "#ffffff", note };
});

// Logos for the Stack section chips, by item name. Items with no official logo get none.
const STACK_ICONS = {
  'React / Next.js': 'siReact', JavaScript: 'siJavascript', TypeScript: 'siTypescript', 'Tailwind CSS': 'siTailwindcss',
  Flutter: 'siFlutter', Dart: 'siDart', 'ASP.NET Core': 'siDotnet', 'Node.js / Express': 'siNodedotjs', Python: 'siPython',
  'Laravel (PHP)': 'siLaravel', 'MySQL / PostgreSQL': 'siPostgresql', MongoDB: 'siMongodb', Redis: 'siRedis',
  'Entity Framework Core': 'siDotnet', Firebase: 'siFirebase', 'Embedded C': 'siC', ESP32: 'siEspressif',
  Docker: 'siDocker', 'Git / GitHub': 'siGithub', Postman: 'siPostman', Figma: 'siFigma',
};
const TEXT_ICONS = { 'C#': '#68217A', 'SQL Server': '#A91D22' };

export function stackIcon(item) {
  const icon = si[STACK_ICONS[item]];
  if (icon) return { path: icon.path, color: parseInt(icon.hex, 16) < 0x222222 ? 'currentColor' : `#${icon.hex}` };
  return TEXT_ICONS[item] ? { text: item === 'C#' ? 'C#' : 'SQL', color: TEXT_ICONS[item] } : null;
}
