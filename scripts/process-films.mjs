/**
 * The business's own videos → silent loops for the website, with their first
 * frame as the photo shown before they play. Needs ffmpeg.
 *
 *   node scripts/process-films.mjs            every film
 *   node scripts/process-films.mjs waves      only the films whose name contains "waves"
 *
 * assets-src/desert-tour is not in the repository, which is public: the
 * original videos have sound.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";

const SRC = "assets-src/desert-tour/WhatsApp Video 2026-12-24 at ";
const FADE = 0.8;

/**
 * `from`–`to`: the part that is kept (seconds). `start`: its best moment. The
 * loop starts there and runs back to it, so the photo is the first frame and
 * only the cut in the middle needs a cross-fade. `crop` drops the coloured bars
 * (and the fringe of a parasol above the caravan) and `white` undoes the darkening of the videos taken from a story. Moving
 * water is heavy: a higher `crf` keeps those files light.
 */
const FILMS = [
  { name: "sunset-caravan", file: "21.26.31.mp4", from: 5, to: 16.4, start: 10.1, crop: "558:992:9:32", white: 0.76 },
  { name: "sunset-camel-ride", file: "21.28.00.mp4", from: 16, to: 31, start: 26, crf: 30 },
  { name: "sunset-waves", file: "21.27.21.mp4", from: 0, to: 10.6, start: 4, crf: 30 },
  { name: "sunset-horses", file: "21.23.49.mp4", from: 0, to: 13.4, start: 2.2, crop: "576:320:0:350", white: 0.68 },
  { name: "sunset-riders", file: "21.24.41.mp4", from: 0, to: 8.2, start: 4.8, crop: "576:324:0:350", white: 0.76 },
];

const ffmpeg = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
mkdirSync("public/videos", { recursive: true });

for (const { name, file, from, to, start, crop, white, crf = 27 } of FILMS.filter((f) => f.name.includes(process.argv[2] ?? ""))) {
  const film = `public/videos/${name}.mp4`;
  const poster = `public/images/client/${name}.webp`;
  const look = ["fps=30", crop && `crop=${crop}`, white && `colorlevels=rimax=${white}:gimax=${white}:bimax=${white}`, "setsar=1", "format=yuv420p"].filter(Boolean).join(",");
  const graph =
    `[0:v]${look},split[a][b];` +
    `[a]trim=${start}:${to},setpts=PTS-STARTPTS,settb=1/30[end];[b]trim=${from}:${start},setpts=PTS-STARTPTS,settb=1/30[begin];` +
    `[end][begin]xfade=transition=fade:duration=${FADE}:offset=${(to - start - FADE).toFixed(3)}[v]`;
  ffmpeg("-i", SRC + file, "-filter_complex", graph, "-map", "[v]", "-an", "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-profile:v", "high", "-movflags", "+faststart", "-map_metadata", "-1", film);
  ffmpeg("-i", film, "-frames:v", "1", "-c:v", "libwebp", "-quality", "84", poster);
  console.log(name, Math.round(statSync(film).size / 1024), "KB, photo", Math.round(statSync(poster).size / 1024), "KB");
}
