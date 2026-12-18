import { load as yamlLoad } from "js-yaml";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import { HtmlBasePlugin } from "@11ty/eleventy";

// PATH_PREFIX is only set for the GitHub Pages preview, which lives in a subfolder.
const PATH_PREFIX = process.env.PATH_PREFIX || "/";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const d = (v) => (v instanceof Date ? v : new Date(v + "T00:00:00Z"));
const ymd = (v) => d(v).toISOString().slice(0, 10);
const todayEastern = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());

export default function (cfg) {
  cfg.addDataExtension("yaml,yml", (text) => yamlLoad(text));

  cfg.addPlugin(eleventyImageTransformPlugin, {
    formats: ["webp", "jpeg"],
    widths: [480, 960, 1600],
    htmlOptions: {
      imgAttributes: { loading: "lazy", decoding: "async", sizes: "(min-width: 60em) 33vw, 100vw" },
      pictureAttributes: {},
    },
  });

  cfg.addPlugin(HtmlBasePlugin);
  cfg.addGlobalData("preview", PATH_PREFIX !== "/");

  cfg.addPassthroughCopy({ "src/files": "files", "src/freight-data": "freight-data", "src/css": "css", "src/js": "js", "src/admin": "admin", "src/static": "/" });
  cfg.addPassthroughCopy({ "src/media/site": "media/site", "src/media/standards": "media/standards" });
  cfg.addPassthroughCopy({
    "node_modules/@fontsource-variable/besley/files/besley-latin-wght-normal.woff2": "fonts/besley.woff2",
    "node_modules/@fontsource-variable/libre-franklin/files/libre-franklin-latin-wght-normal.woff2": "fonts/libre-franklin.woff2",
    "node_modules/@fontsource-variable/libre-franklin/files/libre-franklin-latin-wght-italic.woff2": "fonts/libre-franklin-italic.woff2",
  });

  cfg.addGlobalData("build", () => ({ today: todayEastern(), year: todayEastern().slice(0, 4) }));

  const byStart = (a, b) => d(a.data.start) - d(b.data.start);
  cfg.addCollection("shows", (c) => c.getFilteredByGlob("src/content/shows/*.md").sort(byStart));
  cfg.addCollection("regional", (c) => c.getFilteredByGlob("src/content/regional/*.md").sort(byStart));
  cfg.addCollection("albums", (c) =>
    c.getFilteredByGlob("src/content/albums/*.md").sort((a, b) => {
      const ta = a.data.taken ? d(a.data.taken).getTime() : 0, tb = b.data.taken ? d(b.data.taken).getTime() : 0;
      return tb - ta || (a.data.order || 99) - (b.data.order || 99);
    })
  );
  cfg.addCollection("tips", (c) => c.getFilteredByGlob("src/content/tips/*.md").sort((a, b) => a.date - b.date));
  cfg.addCollection("standards", (c) => c.getFilteredByGlob("src/content/standards/*.md").sort((a, b) => (a.data.order || 0) - (b.data.order || 0)));

  cfg.addFilter("ymd", ymd);
  cfg.addFilter("upcoming", (items, today) => items.filter((i) => ymd(i.data.end || i.data.start) >= today));
  cfg.addFilter("past", (items, today) => items.filter((i) => ymd(i.data.end || i.data.start) < today).reverse());
  cfg.addFilter("publicOnly", (items) => items.filter((i) => i.data.public !== false));
  cfg.addFilter("monthShort", (v) => MONTHS[d(v).getUTCMonth()].slice(0, 3));
  cfg.addFilter("year", (v) => d(v).getUTCFullYear());
  cfg.addFilter("dayRange", (start, end) => {
    const s = d(start), e = d(end || start);
    if (ymd(s) === ymd(e)) return String(s.getUTCDate());
    if (s.getUTCMonth() === e.getUTCMonth()) return `${s.getUTCDate()}–${e.getUTCDate()}`;
    return `${s.getUTCDate()}–${MONTHS[e.getUTCMonth()].slice(0, 3)} ${e.getUTCDate()}`;
  });
  cfg.addFilter("weekdays", (start, end) => {
    const s = d(start), e = d(end || start);
    if (ymd(s) === ymd(e)) return DAYS[s.getUTCDay()];
    return `${DAYS[s.getUTCDay()].slice(0, 3)} to ${DAYS[e.getUTCDay()].slice(0, 3)}`;
  });
  cfg.addFilter("longRange", (start, end) => {
    const s = d(start), e = d(end || start);
    const one = (x) => `${MONTHS[x.getUTCMonth()]} ${x.getUTCDate()}`;
    if (ymd(s) === ymd(e)) return `${DAYS[s.getUTCDay()]}, ${one(s)}, ${s.getUTCFullYear()}`;
    if (s.getUTCMonth() === e.getUTCMonth()) return `${MONTHS[s.getUTCMonth()]} ${s.getUTCDate()}–${e.getUTCDate()}, ${e.getUTCFullYear()}`;
    return `${one(s)} – ${one(e)}, ${e.getUTCFullYear()}`;
  });
  cfg.addFilter("monthYear", (v) => `${MONTHS[d(v).getUTCMonth()]} ${d(v).getUTCFullYear()}`);
  cfg.addFilter("icsDate", (v, plus = 0) => {
    const x = new Date(d(v).getTime() + plus * 864e5);
    return x.toISOString().slice(0, 10).replace(/-/g, "");
  });
  cfg.addFilter("icsText", (s) => String(s || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1"));
  cfg.addFilter("mapsUrl", (address, venue) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([venue, address].filter(Boolean).join(", ")));
  cfg.addFilter("ytId", (url) => (String(url).match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/) || [])[1] || "");
  cfg.addFilter("host", (url) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } });
  cfg.addFilter("groupBy", (items, key) => {
    const out = [];
    for (const it of items || []) {
      let g = out.find((x) => x.name === it[key]);
      if (!g) out.push((g = { name: it[key], items: [] }));
      g.items.push(it);
    }
    return out;
  });
  cfg.addFilter("stem", (item) => item.inputPath.split("/").pop().replace(/\.md$/, ""));
  cfg.addFilter("limit", (items, n) => items.slice(0, n));
  cfg.addFilter("tel", (s) => "tel:+1" + String(s).split(" or ")[0].replace(/\D/g, ""));

  return {
    pathPrefix: PATH_PREFIX,
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
