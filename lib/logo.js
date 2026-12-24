// Finds the picture a project already uses for itself: its app icon, touch icon or logo.
const SKIP = /(^|\/)(node_modules|vendor|pods|tests?|__tests__|fixtures|examples?|archive|_archive|third_party|\.planning)\//i;
const KINDS = [
  [/^appicon.*(1024|512@2x).*\.png$/i, 100], [/^(app-?|pwa-?)?icon[-_]?(1024|512)(x\1|x512|x1024)?\.png$/i, 96],
  [/^android-chrome-512x512\.png$/i, 90], [/^icon-512-maskable\.png$/i, 86], [/^apple-touch-icon\.png$/i, 84],
  [/^(app-?)?icon\.(png|svg|webp)$/i, 76], [/^icon[-_]?(192|256)(x\d+)?\.png$/i, 74], [/^logo([-_]?(mark|icon))?\.(png|svg|webp)$/i, 72], [/^favicon\.svg$/i, 62],
];
export function pickLogo(paths) {
  let best = null, top = 0;
  for (const path of paths) {
    if (SKIP.test(path)) continue;
    const parts = path.split('/'), file = parts.at(-1), kind = KINDS.find(([re]) => re.test(file));
    if (!kind) continue;
    const score = kind[1] - parts.length * 1.5 - (/dark|tinted|mono|white|black|beta|dev\b/i.test(path) ? 25 : 0);
    if (score > top) { top = score; best = path; }
  }
  return best;
}
// The tree can be megabytes. Matching the text directly is far cheaper than parsing it.
export const imagePaths = (treeText) => [...treeText.matchAll(/"path":\s*"([^"\\]+\.(?:png|svg|webp))"/gi)].map((m) => m[1]);
