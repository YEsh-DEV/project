import assert from "node:assert/strict";

const TAG_VARIANTS = new Set([
  "three", "websockets", "react", "redis", "gray", "html", "css", "javascript",
  "node", "next", "kubernetes", "postgresql", "ogl", "glsl",
  "python", "langchain", "llamaindex", "livekit", "groq", "qdrant", "fastapi",
  "xgboost", "sqlite", "docker", "recharts", "pytorch", "chromadb", "networkx",
  "neo4j", "scikit-learn", "java", "spring-boot", "kafka", "typescript",
  "rabbitmq", "onnx", "mediapipe", "opencv", "bm25",
  "experience", "education", "skills",
]);

const PROJECT_IDS = ["nexi", "paycore", "agentlens", "palmvein"];

const mods = await Promise.all(
  PROJECT_IDS.map((slug) => import(`../src/content/projects/en/${slug}.ts`)),
);

const blogs = mods.map((m) => m.default);

assert.equal(blogs.length, PROJECT_IDS.length, "expected 4 project blogs");

for (const blog of blogs) {
  assert.ok(blog.title, `${blog.title || "?"}: non-empty title`);
  assert.ok(blog.tags && Array.isArray(blog.tags), `${blog.title}: tags array`);
  assert.ok(blog.tags.length > 0, `${blog.title}: non-empty tags`);
  for (const tag of blog.tags) {
    assert.ok(TAG_VARIANTS.has(tag), `${blog.title}: invalid skill tag "${tag}"`);
  }
  assert.ok(Array.isArray(blog.components), `${blog.title}: components array`);

  const types = blog.components.map((c) => c.type);
  assert.ok(types.includes("architectureFlow"), `${blog.title}: missing architectureFlow`);
  assert.ok(types.includes("incidentLog"), `${blog.title}: missing incidentLog`);

  const arch = blog.components.find((c) => c.type === "architectureFlow").props;
  assert.ok(arch.nodes && arch.nodes.length > 0, `${blog.title}: architectureFlow nodes`);
  assert.ok(arch.flows && arch.flows.length > 0, `${blog.title}: architectureFlow flows`);

  const inc = blog.components.find((c) => c.type === "incidentLog").props;
  assert.ok(inc.entries && inc.entries.length > 0, `${blog.title}: incidentLog entries`);
  for (const entry of inc.entries) {
    assert.ok(entry.id && entry.issue && entry.rootCause && entry.fix && entry.verifiedBy,
      `${blog.title}: incident entry incomplete`);
    assert.ok(["critical", "high", "medium"].includes(entry.severity),
      `${blog.title}: invalid severity`);
  }
}

console.log("PASS: all 4 project blogs valid (title, tags, architectureFlow, incidentLog)");

// Previews: no placeholder.png, valid skills, liveUrl/sourceUrl present
const previewMod = await import("../src/content/projects/previews/en.ts");
const previews = previewMod.default;

assert.ok(Array.isArray(previews), "previews is array");
const previewSlugs = previews.map((p) => p.slug);
for (const slug of PROJECT_IDS) {
  assert.ok(previewSlugs.includes(slug), `preview missing slug ${slug}`);
}

const previewBySlug = Object.fromEntries(previews.map((p) => [p.slug, p]));

for (const p of previews) {
  assert.ok(!String(p.thumbnail).includes("placeholder.png"), `${p.slug}: no placeholder.png thumbnail`);
  assert.ok(p.skills && Array.isArray(p.skills), `${p.slug}: skills array`);
  for (const tag of p.skills) {
    assert.ok(TAG_VARIANTS.has(tag), `${p.slug}: invalid skill tag "${tag}"`);
  }
  const live = p.liveUrl;
  const source = p.sourceUrl;
  assert.ok(source, `${p.slug}: missing sourceUrl`);
  if (live) {
    assert.ok(/^https?:\/\//.test(live), `${p.slug}: liveUrl must be http(s)`);
  }
  assert.ok(/^https?:\/\//.test(source), `${p.slug}: sourceUrl must be http(s)`);
}

// Nexi must have a live URL; PayCore/AgentLens/PalmVein source-only
assert.equal(previewBySlug.nexi.liveUrl, "https://nexi-ntl.vercel.app/", "nexi liveUrl");
assert.equal(previewBySlug.paycore.liveUrl, undefined, "paycore no liveUrl");
assert.equal(previewBySlug.agentlens.liveUrl, undefined, "agentlens no liveUrl");
assert.equal(previewBySlug.palmvein.liveUrl, undefined, "palmvein no liveUrl");

console.log("PASS: previews valid (no placeholder.png, skills valid, liveUrl/sourceUrl verified)");
console.log("ALL PROJECT-CONTENT CHECKS PASSED");