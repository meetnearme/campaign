import { readFileSync } from "node:fs";
import { extname } from "node:path";

const types = {
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp"
};

export default function (eleventy) {
  // Inline media so the two pages can also be reviewed offline.
  eleventy.addWatchTarget("src/assets/");
  eleventy.addPassthroughCopy("src/robots.txt");
  eleventy.addFilter("usd", (n) => `$${n.toLocaleString("en-US")}`);
  eleventy.addFilter("pledgeTotal", (counts) =>
    Object.values(counts).reduce((sum, count) => sum + 10 * count, 0)
  );
  eleventy.addShortcode("asset", (name) => {
    const mime = types[extname(name)];
    if (!mime) throw new Error(`Unknown asset format: ${name}`);
    return `data:${mime};base64,${readFileSync(`src/assets/${name}`, "base64")}`;
  });
  return {
    dir: { input: "src", output: "_site" },
    templateFormats: ["njk"]
  };
}
