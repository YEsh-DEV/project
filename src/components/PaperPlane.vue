<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";

export interface PaperPlaneData {
  name: string;
  email: string;
  message: string;
}

export interface FlightTargetPoint {
  x: number;
  y: number;
}

const props = withDefaults(
  defineProps<{
    to?: string;
    sentTitle?: string;
    placeholder?: string;
    accent?: string;
    /** Optional resolver returning viewport CSS pixels (x, y) where the plane should land */
    flightTarget?: (() => FlightTargetPoint | null) | null;
  }>(),
  {
    to: "Yeshwanth",
    sentTitle: "Your letter is in the air",
    placeholder: "Write anything — a hello, a project, an idea…",
    accent: "#263c70",
    flightTarget: null,
  },
);

const emit = defineEmits<{
  submit: [data: PaperPlaneData];
  arrive: [];
}>();

/* ── tiny vector + matrix kit ──────────────────────────────────────────── */

type V3 = [number, number, number];
type V2 = [number, number];
type M4 = Float32Array;

function rotAbout(p: V3, a: V3, u: V3, th: number): V3 {
  const vx = p[0] - a[0];
  const vy = p[1] - a[1];
  const vz = p[2] - a[2];
  const c = Math.cos(th);
  const s = Math.sin(th);
  const cx = u[1] * vz - u[2] * vy;
  const cy = u[2] * vx - u[0] * vz;
  const cz = u[0] * vy - u[1] * vx;
  const d = (u[0] * vx + u[1] * vy + u[2] * vz) * (1 - c);
  return [
    a[0] + vx * c + cx * s + u[0] * d,
    a[1] + vy * c + cy * s + u[1] * d,
    a[2] + vz * c + cz * s + u[2] * d,
  ];
}

function m4(): M4 {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

function mul(a: M4, b: M4): M4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += (a[k * 4 + r] ?? 0) * (b[c * 4 + k] ?? 0);
      o[c * 4 + r] = s;
    }
  }
  return o;
}

function tr(x: number, y: number, z: number): M4 {
  const m = m4();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

function rx(t: number): M4 {
  const m = m4();
  const c = Math.cos(t);
  const s = Math.sin(t);
  m[5] = c;
  m[6] = s;
  m[9] = -s;
  m[10] = c;
  return m;
}

function ry(t: number): M4 {
  const m = m4();
  const c = Math.cos(t);
  const s = Math.sin(t);
  m[0] = c;
  m[2] = -s;
  m[8] = s;
  m[10] = c;
  return m;
}

function rz(t: number): M4 {
  const m = m4();
  const c = Math.cos(t);
  const s = Math.sin(t);
  m[0] = c;
  m[1] = s;
  m[4] = -s;
  m[5] = c;
  return m;
}

function sc(k: number): M4 {
  const m = m4();
  m[0] = m[5] = m[10] = k;
  return m;
}

function persp(fov: number, asp: number, n: number, f: number): M4 {
  const m = new Float32Array(16);
  const t = 1 / Math.tan(fov / 2);
  m[0] = t / asp;
  m[5] = t;
  m[10] = (f + n) / (n - f);
  m[11] = -1;
  m[14] = (2 * f * n) / (n - f);
  return m;
}

function xf(m: M4, p: V3): V3 {
  const x = p[0];
  const y = p[1];
  const z = p[2];
  const w = (m[3] ?? 0) * x + (m[7] ?? 0) * y + (m[11] ?? 0) * z + (m[15] ?? 1);
  return [
    ((m[0] ?? 0) * x + (m[4] ?? 0) * y + (m[8] ?? 0) * z + (m[12] ?? 0)) / w,
    ((m[1] ?? 0) * x + (m[5] ?? 0) * y + (m[9] ?? 0) * z + (m[13] ?? 0)) / w,
    ((m[2] ?? 0) * x + (m[6] ?? 0) * y + (m[10] ?? 0) * z + (m[14] ?? 0)) / w,
  ];
}

/* ── origami fold geometry ─────────────────────────────────────────────── */

interface Vert {
  u: number;
  v: number;
  st: V3[];
}

interface Rot {
  side: (p: V3) => boolean;
  axisA: V3;
  axisU: V3;
  th: number;
  lift: number;
  dist: (p: V3) => number;
}

interface Stage {
  rots: Rot[];
}

function buildPlane(W: number, H: number) {
  const hw = W / 2;
  const hh = H / 2;
  const verts: Vert[] = [];
  let tris: [number, number, number][] = [];
  const GX = 4;
  const GY = 5;

  for (let j = 0; j <= GY; j++) {
    for (let i = 0; i <= GX; i++) {
      const x = -hw + (W * i) / GX;
      const y = -hh + (H * j) / GY;
      verts.push({ u: i / GX, v: j / GY, st: [[x, y, 0]] });
    }
  }

  for (let j = 0; j < GY; j++) {
    for (let i = 0; i < GX; i++) {
      const a = j * (GX + 1) + i;
      const b = a + 1;
      const c = a + GX + 2;
      const d = a + GX + 1;
      tris.push([a, b, c], [a, c, d]);
    }
  }

  let edgeCache: Record<string, number> = {};

  const split = (ls: number, a: V2, d: V2) => {
    edgeCache = {};
    const sd = (i: number) => {
      const p = verts[i]!.st[ls]!;
      return d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0]);
    };
    const mid = (i: number, j: number) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      const hit = edgeCache[key];
      if (hit !== undefined) return hit;
      const si = sd(i);
      const sj = sd(j);
      const t = si / (si - sj);
      const A = verts[i]!;
      const B = verts[j]!;
      const st: V3[] = A.st.map((p, k) => {
        const bp = B.st[k]!;
        return [p[0] + (bp[0] - p[0]) * t, p[1] + (bp[1] - p[1]) * t, p[2] + (bp[2] - p[2]) * t];
      });
      verts.push({ u: A.u + (B.u - A.u) * t, v: A.v + (B.v - A.v) * t, st });
      const idxNew = verts.length - 1;
      edgeCache[key] = idxNew;
      return idxNew;
    };

    const out: [number, number, number][] = [];
    const eps = 0.01;
    for (const tri of tris) {
      const s = tri.map(sd);
      if (s.every((x) => x >= -eps) || s.every((x) => x <= eps)) {
        out.push(tri);
        continue;
      }
      const pos: number[] = [];
      const neg: number[] = [];
      for (let k = 0; k < 3; k++) {
        const i = tri[k]!;
        const j = tri[(k + 1) % 3]!;
        const si = s[k]!;
        const sj = s[(k + 1) % 3]!;
        if (si >= -eps) pos.push(i);
        if (si <= eps) neg.push(i);
        if ((si > eps && sj < -eps) || (si < -eps && sj > eps)) {
          const m = mid(i, j);
          pos.push(m);
          neg.push(m);
        }
      }
      for (const poly of [pos, neg]) {
        for (let k = 1; k < poly.length - 1; k++) {
          out.push([poly[0]!, poly[k]!, poly[k + 1]!]);
        }
      }
    }
    tris = out;
  };

  const sideFn = (a: V2, d: V2, probe: V2) => {
    const sgn = Math.sign(d[0] * (probe[1] - a[1]) - d[1] * (probe[0] - a[0]));
    return {
      side: (p: V3) => sgn * (d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) > 0.01,
      dist: (p: V3) => Math.abs(d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])),
    };
  };

  const norm = (x: number, y: number): V2 => {
    const l = Math.hypot(x, y);
    return [x / l, y / l];
  };

  const stages: Stage[] = [];
  const sideStage: number[][] = [];

  const signFor = (a: V3, u: V3, probe: V3, wantUp: boolean) => {
    const r = rotAbout(probe, a, u, Math.PI / 2);
    return r[2] > probe[2] === wantUp ? 1 : -1;
  };

  const addStage = (
    defs: {
      ls: number;
      a: V2;
      d: V2;
      probe: V2;
      th: number;
      lift: number;
      axis?: () => { A: V3; U: V3 };
      up: boolean;
    }[],
  ) => {
    const k = stages.length;
    for (const df of defs) split(df.ls, df.a, df.d);
    const rots: Rot[] = [];
    const lsList: number[] = [];

    for (const df of defs) {
      const sf = sideFn(df.a, df.d, df.probe);
      const ax = df.axis ? df.axis() : { A: [df.a[0], df.a[1], 0] as V3, U: [df.d[0], df.d[1], 0] as V3 };
      const probe3: V3 = [df.probe[0], df.probe[1], 0];
      const sgn = signFor(ax.A, ax.U, probe3, df.up);
      rots.push({ side: sf.side, dist: sf.dist, axisA: ax.A, axisU: ax.U, th: df.th * sgn, lift: df.lift });
      lsList.push(df.ls);
    }

    stages.push({ rots });
    sideStage.push(lsList);

    for (const vt of verts) {
      const prev = vt.st[k]!;
      let next = prev;
      for (let r = 0; r < rots.length; r++) {
        const R = rots[r]!;
        const sp = vt.st[lsList[r]!]!;
        if (R.side(sp)) {
          next = rotAbout(prev, R.axisA, R.axisU, R.th);
          if (R.lift) next = [next[0], next[1], next[2] + R.lift * Math.min(1, R.dist(sp) / 18)];
          break;
        }
      }
      vt.st[k + 1] = next;
    }
  };

  // 1 · top corners to centre line
  addStage([
    { ls: 0, a: [0, hh], d: norm(-hw, -hw), probe: [-hw, hh], th: Math.PI, lift: 1.4, up: true },
    { ls: 0, a: [0, hh], d: norm(hw, -hw), probe: [hw, hh], th: Math.PI, lift: 1.4, up: true },
  ]);

  // 2 · slanted edges to centre again
  const b = Math.tan(Math.PI / 8);
  addStage([
    { ls: 1, a: [0, hh], d: norm(-b, -1), probe: [-hw, -hh * 0.2], th: Math.PI, lift: 3.2, up: true },
    { ls: 1, a: [0, hh], d: norm(b, -1), probe: [hw, -hh * 0.2], th: Math.PI, lift: 3.2, up: true },
  ]);

  // 3 · fold in half around keel
  const keel = (80 * Math.PI) / 180;
  addStage([
    { ls: 2, a: [0, 0], d: [0, 1], probe: [-hw, 0], th: keel, lift: 0, up: true },
    { ls: 2, a: [0, 0], d: [0, -1], probe: [hw, 0], th: keel, lift: 0, up: true },
  ]);

  // 4 · wings fold down
  const dk = Math.max(14, W * 0.1);
  const s3 = stages[2]!;
  const hingeL = rotAbout([-dk, 0, 0], s3.rots[0]!.axisA, s3.rots[0]!.axisU, s3.rots[0]!.th);
  const hingeR = rotAbout([dk, 0, 0], s3.rots[1]!.axisA, s3.rots[1]!.axisU, s3.rots[1]!.th);
  addStage([
    { ls: 2, a: [-dk, 0], d: [0, 1], probe: [-hw, 0], th: keel, lift: 0, axis: () => ({ A: hingeL, U: [0, 1, 0] }), up: false },
    { ls: 2, a: [dk, 0], d: [0, -1], probe: [hw, 0], th: keel, lift: 0, axis: () => ({ A: hingeR, U: [0, 1, 0] }), up: false },
  ]);

  for (let r = 0; r < 2; r++) {
    const R = stages[3]!.rots[r]!;
    const tip = rotAbout(r === 0 ? [-hw, 0, 0] : [hw, 0, 0], s3.rots[r]!.axisA, s3.rots[r]!.axisU, s3.rots[r]!.th);
    const a1 = rotAbout(tip, R.axisA, R.axisU, R.th);
    const a2 = rotAbout(tip, R.axisA, R.axisU, -R.th);
    if (Math.abs(a2[2] - R.axisA[2]) < Math.abs(a1[2] - R.axisA[2])) {
      R.th = -R.th;
    }
  }

  for (const vt of verts) {
    const prev = vt.st[3]!;
    let next = prev;
    for (let r = 0; r < 2; r++) {
      const R = stages[3]!.rots[r]!;
      if (R.side(vt.st[2]!)) {
        next = rotAbout(prev, R.axisA, R.axisU, R.th);
        break;
      }
    }
    vt.st[4] = next;
  }

  const idx = new Uint16Array(tris.flat());
  const uv = new Float32Array(verts.length * 2);
  verts.forEach((v, i) => {
    uv[i * 2] = v.u;
    uv[i * 2 + 1] = v.v;
  });

  const pose = (s: number, t: number, out: Float32Array) => {
    for (let i = 0; i < verts.length; i++) {
      const vt = verts[i]!;
      let p = vt.st[s]!;
      if (s < 4 && t > 0) {
        const st = stages[s]!;
        const ls = sideStage[s]!;
        for (let r = 0; r < st.rots.length; r++) {
          const R = st.rots[r]!;
          const sp = vt.st[ls[r]!]!;
          if (R.side(sp)) {
            p = rotAbout(p, R.axisA, R.axisU, R.th * t);
            if (R.lift) p = [p[0], p[1], p[2] + R.lift * t * Math.min(1, R.dist(sp) / 18)];
            break;
          }
        }
      }
      out[i * 3] = p[0];
      out[i * 3 + 1] = p[1];
      out[i * 3 + 2] = p[2];
    }
    return out;
  };

  return { count: verts.length, idx, uv, pose };
}

/* ── 2D letter canvas texture matched to site palette & fonts ──────────── */

function wrap(c: CanvasRenderingContext2D, text: string, maxW: number) {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const w of para.split(/\s+/)) {
      if (!w) continue;
      const t = line ? `${line} ${w}` : w;
      if (c.measureText(t).width > maxW && line) {
        out.push(line);
        line = w;
      } else {
        line = t;
      }
    }
    out.push(line);
  }
  return out;
}

function drawLetter(
  cv: HTMLCanvasElement,
  W: number,
  H: number,
  dpr: number,
  d: PaperPlaneData,
  to: string,
  accent: string,
) {
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  const c = cv.getContext("2d");
  if (!c) return;

  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = "#f7f9fc";
  c.fillRect(0, 0, W, H);

  for (let i = 0; i < (W * H) / 20; i++) {
    c.fillStyle = Math.random() < 0.5 ? "rgba(38,60,112,.04)" : "rgba(255,255,255,.6)";
    c.fillRect(Math.random() * W, Math.random() * H, 1, 1);
  }

  const pad = W * 0.09;
  c.strokeStyle = "rgba(38,60,112,.14)";
  c.lineWidth = 1;
  for (let y = H * 0.3; y < H - pad * 0.8; y += 30) {
    c.beginPath();
    c.moveTo(pad, y);
    c.lineTo(W - pad, y);
    c.stroke();
  }

  const sw = W * 0.16;
  const sh = sw * 1.2;
  const sx = W - pad - sw;
  const sy = pad * 0.8;
  c.fillStyle = "#ffffff";
  c.fillRect(sx - 3, sy - 3, sw + 6, sh + 6);
  c.fillStyle = accent;
  c.fillRect(sx, sy, sw, sh);

  c.fillStyle = "rgba(255,255,255,.94)";
  c.beginPath();
  const cx = sx + sw / 2;
  const cy = sy + sh * 0.46;
  const k = sw * 0.28;
  c.moveTo(cx - k, cy + k * 0.2);
  c.lineTo(cx + k, cy - k * 0.6);
  c.lineTo(cx - k * 0.1, cy + k * 0.7);
  c.closePath();
  c.fill();

  c.font = `700 ${sw * 0.16}px "Dancing Script", "Brush Script MT", cursive`;
  c.textAlign = "center";
  c.fillText("Air Mail", cx, sy + sh * 0.88);

  c.textAlign = "left";
  c.fillStyle = "rgba(21,28,40,.58)";
  c.font = `600 ${Math.max(12, W * 0.032)}px "Dancing Script", "Brush Script MT", cursive`;
  c.fillText(`To · ${to}`, pad, pad * 1.1);
  c.fillText(
    new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    pad,
    pad * 1.1 + W * 0.045,
  );

  c.fillStyle = "#151c28";
  c.font = `700 ${W * 0.072}px "Dancing Script", "Brush Script MT", cursive`;
  c.fillText(`Dear ${to},`, pad, H * 0.3 - 8);

  c.font = `600 ${W * 0.056}px "Dancing Script", "Brush Script MT", cursive`;
  const lines = wrap(c, d.message || "…", W - pad * 2);
  lines.slice(0, Math.floor((H * 0.5) / 30)).forEach((l, i) => {
    c.fillText(l, pad, H * 0.3 + 30 * (i + 1) - 8);
  });

  c.font = `700 ${W * 0.062}px "Dancing Script", "Brush Script MT", cursive`;
  c.textAlign = "right";
  c.fillText(`— ${d.name || "a friend"}`, W - pad, H - pad * 1.25);

  c.font = `600 ${Math.max(12, W * 0.032)}px "Dancing Script", "Brush Script MT", cursive`;
  c.fillStyle = "rgba(21,28,40,.58)";
  c.fillText(d.email, W - pad, H - pad * 0.7);
}

/* ── WebGL2 folding + targeted Bezier flight animation ─────────────────── */

const VS = `#version 300 es
in vec3 p; in vec2 uv; uniform mat4 mv; uniform mat4 pr; out vec2 vUv; out vec3 vP;
void main(){ vUv = uv; vec4 w = mv * vec4(p,1.); vP = w.xyz; gl_Position = pr * w; }`;

const FS = `#version 300 es
precision highp float; in vec2 vUv; in vec3 vP; uniform sampler2D tx; uniform float fade; out vec4 o;
void main(){
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));
  vec3 L = normalize(vec3(-.55,.35,.76));
  float d = abs(dot(n, L));
  float sh = .62 + .42 * d + .06 * pow(d, 30.);
  vec3 c = gl_FrontFacing ? texture(tx, vUv).rgb : vec3(.886,.914,.945);
  o = vec4(c * sh, fade);
}`;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpAngle = (a: number, b: number, t: number) => {
  const diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  return a + (diff < -Math.PI ? diff + Math.PI * 2 : diff) * t;
};

function fly(
  rect: DOMRect,
  tex: HTMLCanvasElement,
  onDone: () => void,
  resolveTarget?: (() => FlightTargetPoint | null) | null,
  onArrive?: () => void,
) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  const wrapEl = document.createElement("div");
  wrapEl.style.cssText = "position:fixed;inset:0;z-index:2147483000;pointer-events:none";
  const cv = document.createElement("canvas");
  cv.width = Math.round(vw * dpr);
  cv.height = Math.round(vh * dpr);
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const trail = document.createElement("canvas");
  trail.width = cv.width;
  trail.height = cv.height;
  trail.style.cssText = cv.style.cssText;
  wrapEl.appendChild(trail);
  wrapEl.appendChild(cv);
  document.body.appendChild(wrapEl);

  const gl = cv.getContext("webgl2", { antialias: true, premultipliedAlpha: false, alpha: true });
  if (!gl) {
    wrapEl.remove();
    onArrive?.();
    onDone();
    return () => {};
  }

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };
  const vShader = compile(gl.VERTEX_SHADER, VS);
  const fShader = compile(gl.FRAGMENT_SHADER, FS);
  const pg = gl.createProgram();
  if (!pg || !vShader || !fShader) {
    wrapEl.remove();
    onArrive?.();
    onDone();
    return () => {};
  }
  gl.attachShader(pg, vShader);
  gl.attachShader(pg, fShader);
  gl.linkProgram(pg);
  gl.deleteShader(vShader);
  gl.deleteShader(fShader);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) {
    gl.deleteProgram(pg);
    wrapEl.remove();
    onArrive?.();
    onDone();
    return () => {};
  }
  gl.useProgram(pg);

  const W = rect.width;
  const H = rect.height;
  const P = buildPlane(W, H);
  const pos = new Float32Array(P.count * 3);
  const pb = gl.createBuffer();
  const ub = gl.createBuffer();
  const ib = gl.createBuffer();

  gl.bindBuffer(gl.ARRAY_BUFFER, ub);
  gl.bufferData(gl.ARRAY_BUFFER, P.uv, gl.STATIC_DRAW);
  const aUv = gl.getAttribLocation(pg, "uv");
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, pb);
  gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
  const aP = gl.getAttribLocation(pg, "p");
  gl.enableVertexAttribArray(aP);
  gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);

  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, P.idx, gl.STATIC_DRAW);

  const tx = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const fov = (30 * Math.PI) / 180;
  const D = vh / 2 / Math.tan(fov / 2);
  const pr = persp(fov, vw / vh, 20, D * 6);
  const view = tr(0, 0, -D);
  const uMv = gl.getUniformLocation(pg, "mv");
  const uPr = gl.getUniformLocation(pg, "pr");
  const uFade = gl.getUniformLocation(pg, "fade");
  gl.uniformMatrix4fv(uPr, false, pr);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.viewport(0, 0, cv.width, cv.height);

  const cx0 = rect.left + W / 2 - vw / 2;
  const cy0 = vh / 2 - (rect.top + H / 2);

  // Resolve landing viewport point (cardboard boxes on right half, or portrait lower-right)
  const fallbackTarget: FlightTargetPoint =
    vw >= 840 ? { x: vw * 0.87, y: vh * 0.51 } : { x: vw * 0.78, y: vh * 0.72 };
  const resolved = resolveTarget?.() ?? fallbackTarget;
  const targetVx = Math.max(vw * 0.45, Math.min(vw * 0.96, resolved.x));
  const targetVy = Math.max(vh * 0.2, Math.min(vh * 0.88, resolved.y));

  // Pre-compensate world X/Y for perspective division so landing lands pixel-exact at targetVx/targetVy
  const targetTx = targetVx - vw / 2;
  const targetTy = vh / 2 - targetVy;
  const targetTz = -D * 2.15;
  const depthScale = (D - targetTz) / D;
  const p0: V3 = [cx0, cy0, 0];
  const p2: V3 = [targetTx * depthScale, targetTy * depthScale, targetTz];

  // Control point arcs cleanly over the upper middle / boy's shoulder, then swoops into boxes
  const midZ = targetTz * 0.42;
  const midScale = (D - midZ) / D;
  const arcTopScreenY = Math.max(cy0, targetTy) + Math.min(vh * 0.24, Math.max(110, Math.abs(targetTx - cx0) * 0.2));
  const midScreenX = lerp(cx0, targetTx, 0.52);
  const p1: V3 = [midScreenX * midScale, arcTopScreenY * midScale, midZ];

  const evalBezier = (u: number): V3 => {
    const inv = 1 - u;
    return [
      inv * inv * p0[0] + 2 * inv * u * p1[0] + u * u * p2[0],
      inv * inv * p0[1] + 2 * inv * u * p1[1] + u * u * p2[1],
      inv * inv * p0[2] + 2 * inv * u * p1[2] + u * u * p2[2],
    ];
  };

  const evalTangent = (u: number): V3 => {
    const inv = 1 - u;
    const dx = 2 * inv * (p1[0] - p0[0]) + 2 * u * (p2[0] - p1[0]);
    const dy = 2 * inv * (p1[1] - p0[1]) + 2 * u * (p2[1] - p1[1]);
    const dz = 2 * inv * (p1[2] - p0[2]) + 2 * u * (p2[2] - p1[2]);
    const len = Math.hypot(dx, dy, dz) || 1;
    return [dx / len, dy / len, dz / len];
  };

  const tc = trail.getContext("2d");
  const pts: V2[] = [];

  const T = {
    f1: [0.15, 0.72] as const,
    f2: [0.76, 1.3] as const,
    f3: [1.34, 1.84] as const,
    f4: [1.88, 2.28] as const,
    tilt: [1.15, 2.25] as const,
    launch: [2.42, 3.72] as const,
  };
  const span = (r: readonly [number, number], s: number) => clamp01((s - r[0]) / (r[1] - r[0]));
  const t0 = performance.now();
  let raf = 0;
  let done = false;
  let arrived = false;

  const cleanup = () => {
    cancelAnimationFrame(raf);
    gl.deleteBuffer(pb);
    gl.deleteBuffer(ub);
    gl.deleteBuffer(ib);
    gl.deleteTexture(tx);
    gl.deleteProgram(pg);
    wrapEl.remove();
  };

  const frame = (now: number) => {
    const s = (now - t0) / 1000;
    let stage = 0;
    let prog = 0;
    if (s >= T.f4[0]) {
      stage = 3;
      prog = ease(span(T.f4, s));
    } else if (s >= T.f3[0]) {
      stage = 2;
      prog = ease(span(T.f3, s));
    } else if (s >= T.f2[0]) {
      stage = 1;
      prog = ease(span(T.f2, s));
    } else {
      stage = 0;
      prog = ease(span(T.f1, s));
    }

    if (prog >= 1 && stage < 3) {
      stage++;
      prog = 0;
    }
    if (stage === 3 && prog >= 1) {
      stage = 4;
      prog = 0;
    }

    P.pose(stage, prog, pos);
    gl.bindBuffer(gl.ARRAY_BUFFER, pb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);

    const tl = ease(span(T.tilt, s));
    const ln = span(T.launch, s);

    // Subtle wind-up pullback before gliding forward along Bezier curve into the boxes
    const pullback = ln < 0.14 ? Math.sin((ln / 0.14) * Math.PI) * 32 : 0;
    const u = ln <= 0.08 ? 0 : clamp01(ease((ln - 0.08) / 0.92));

    const bez = evalBezier(u);
    const tang = evalTangent(Math.max(0.02, u));
    const tPitch = Math.asin(Math.max(-0.96, Math.min(0.96, tang[2])));
    const tYaw = Math.atan2(-tang[0], tang[1]);

    const foldPitch = ((-52 * Math.PI) / 180) * tl;
    const foldYaw = ((-44 * Math.PI) / 180) * tl;
    const aimBlend = clamp01(ln / 0.28);

    const pitch = lerp(foldPitch, tPitch, aimBlend);
    const yaw = lerpAngle(foldYaw, tYaw, aimBlend);
    const roll = Math.sin(u * Math.PI) * 0.42 - ((8 * Math.PI) / 180) * tl;

    const k = lerp(1 - 0.12 * tl, 0.56, ease(u));
    const lift = -H * 0.18 * tl * (1 - u);

    const worldPos: V3 = [
      bez[0] - tang[0] * pullback,
      bez[1] - tang[1] * pullback,
      bez[2] - tang[2] * pullback,
    ];

    const rot = mul(rz(yaw), mul(rx(pitch), ry(roll)));
    const base = tr(worldPos[0], worldPos[1], worldPos[2]);
    const model = mul(base, mul(rot, mul(sc(k), tr(0, lift / k, 0))));
    const mv = mul(view, model);

    gl.uniformMatrix4fv(uMv, false, mv);
    // Fade smoothly just as the nose drops into the cardboard box stack
    gl.uniform1f(uFade, 1 - clamp01((ln - 0.84) / 0.16));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, P.idx.length, gl.UNSIGNED_SHORT, 0);

    if (tc) {
      if (ln > 0.1) {
        const tail = xf(mul(pr, mv), [0, -H * 0.35, 0]);
        pts.push([(tail[0] * 0.5 + 0.5) * trail.width, (0.5 - tail[1] * 0.5) * trail.height]);
      }
      tc.clearRect(0, 0, trail.width, trail.height);

      const c = xf(mul(pr, mv), [0, H * 0.05, 0]);
      const px = (c[0] * 0.5 + 0.5) * trail.width;
      const py = (0.5 - c[1] * 0.5) * trail.height;
      const up = tl * 0.6 + ln * 1.8;
      const r = (W * 0.32 * (1 - 0.35 * tl) + up * 40) * dpr;
      const a = 0.22 * (1 - clamp01(ln * 1.6)) * clamp01(s / 0.3);
      if (a > 0.003) {
        const ox = (18 + up * 60) * dpr;
        const oy = (26 + up * 80) * dpr;
        const g = tc.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r);
        g.addColorStop(0, `rgba(21,28,40,${a.toFixed(3)})`);
        g.addColorStop(1, "rgba(21,28,40,0)");
        tc.fillStyle = g;
        tc.beginPath();
        tc.ellipse(px + ox, py + oy, r, r * 0.62, -0.5, 0, Math.PI * 2);
        tc.fill();
      }

      if (pts.length > 1) {
        tc.lineWidth = 2.2 * dpr;
        tc.setLineDash([2 * dpr, 9 * dpr]);
        tc.lineCap = "round";
        tc.strokeStyle = `rgba(38,60,112,${(0.55 * (1 - clamp01((s - T.launch[1] + 0.05) / 0.85))).toFixed(3)})`;
        tc.beginPath();
        tc.moveTo(pts[0]![0], pts[0]![1]);
        for (let i = 1; i < pts.length; i++) tc.lineTo(pts[i]![0], pts[i]![1]);
        tc.stroke();
      }
    }

    if (ln >= 0.88 && !arrived) {
      arrived = true;
      onArrive?.();
    }
    if (s > T.launch[0] + 0.72 && !done) {
      done = true;
      onDone();
    }
    if (s < T.launch[1] + 0.85) {
      raf = requestAnimationFrame(frame);
    } else {
      cleanup();
    }
  };

  raf = requestAnimationFrame(frame);
  return cleanup;
}

/* ── component state ───────────────────────────────────────────────────── */

type Phase = "write" | "folding" | "sent";

const phase = ref<Phase>("write");
const name = ref("");
const email = ref("");
const message = ref("");
const err = ref("");
const shakeKey = ref(0);
const cardRef = ref<HTMLFormElement | null>(null);
let stopFlight: (() => void) | null = null;

const send = async () => {
  if (!message.value.trim()) {
    err.value = "Write a few words first.";
    shakeKey.value += 1;
    return;
  }
  if (!/^\S+@\S+\.\S+$/.test(email.value)) {
    err.value = "Add an email so the reply can find you.";
    shakeKey.value += 1;
    return;
  }

  err.value = "";
  const payload: PaperPlaneData = { name: name.value, email: email.value, message: message.value };
  emit("submit", payload);

  const card = cardRef.value;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!card || reduced) {
    emit("arrive");
    phase.value = "sent";
    return;
  }

  try {
    await document.fonts?.load('700 30px "Dancing Script"');
  } catch {
    // Fallback gracefully if fonts API rejects
  }

  const rect = card.getBoundingClientRect();
  const tex = document.createElement("canvas");
  drawLetter(tex, rect.width, rect.height, Math.min(2, window.devicePixelRatio || 1), payload, props.to, props.accent);

  phase.value = "folding";
  stopFlight = fly(
    rect,
    tex,
    () => {
      phase.value = "sent";
    },
    props.flightTarget,
    () => {
      emit("arrive");
    },
  );
};

const reset = () => {
  message.value = "";
  err.value = "";
  phase.value = "write";
};

onBeforeUnmount(() => {
  stopFlight?.();
});
</script>

<template>
  <div class="pp-root" :style="{ '--ac': accent }">
    <div class="pp-slot">
      <form
        v-if="phase !== 'sent'"
        ref="cardRef"
        :key="shakeKey"
        class="pp-paper"
        :class="{ 'pp-paper-hide': phase === 'folding', 'pp-paper-shake': shakeKey > 0 }"
        :aria-label="`Letter to ${to}`"
        novalidate
        @submit.prevent="send"
      >
        <div class="pp-meta">
          To · {{ to }}
          <br />
          {{ new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) }}
        </div>

        <div class="pp-stamp" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 12.5L22 4l-6.5 17-4-7.5z" />
          </svg>
          Air Mail
        </div>

        <p class="pp-dear">Dear {{ to }},</p>

        <textarea
          v-model="message"
          class="pp-msg"
          aria-label="Your message"
          :placeholder="placeholder"
        ></textarea>

        <div class="pp-row">
          <input
            v-model="name"
            class="pp-in"
            aria-label="Your name"
            placeholder="Your name"
            autocomplete="name"
          />
          <input
            v-model="email"
            class="pp-in"
            type="email"
            aria-label="Your email"
            placeholder="you@email.com"
            autocomplete="email"
          />
        </div>

        <div class="pp-foot">
          <span class="pp-err" role="alert">{{ err }}</span>
          <button type="submit" class="pp-send" :disabled="phase === 'folding'">
            Fold &amp; send
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
              <path d="M2.5 11.5L21 3.5l-6 17-3.6-6.8z" />
              <path d="M11.4 13.7L21 3.5" />
            </svg>
          </button>
        </div>
      </form>

      <div v-else class="pp-sent" role="status">
        <div class="pp-dots" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
        </div>
        <h3>{{ sentTitle }}</h3>
        <p>
          {{ to }} will read it soon<template v-if="email"> and reply to {{ email }}</template>.
        </p>
        <button type="button" class="pp-again" @click="reset">Write another</button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.pp-root {
  width: 100%;
  font-family: var(--font-sans);
  container-type: inline-size;
}

.pp-slot {
  position: relative;
  width: 100%;
  margin-inline: auto;
  max-width: min(490px, (100svh - 135px) * 0.85);
  aspect-ratio: 440 / 520;

  @media (max-width: 839px) {
    max-width: min(395px, (100svh - 170px) * 0.85);
  }
}

.pp-paper {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  padding: 9% 9% 7%;
  background: #f7f9fc;
  color: var(--color-text-400);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-beige-700);
  box-shadow:
    0 1px 0 rgba(21, 28, 40, 0.04),
    0 24px 48px -26px rgba(21, 28, 40, 0.35),
    0 4px 10px rgba(21, 28, 40, 0.08);
  background-image: repeating-linear-gradient(
    transparent 0 29px,
    rgba(38, 60, 112, 0.14) 29px 30px
  );
  background-position: 0 calc(30% - 9px);
  background-size: 100% 100%;

  &-hide {
    visibility: hidden;
  }

  &-shake {
    animation: pp-shake 0.45s cubic-bezier(0.3, 1.6, 0.5, 1);
  }
}

@keyframes pp-shake {
  20% {
    transform: translateX(-8px) rotate(-0.6deg);
  }
  50% {
    transform: translateX(7px) rotate(0.5deg);
  }
  80% {
    transform: translateX(-3px);
  }
}

.pp-meta {
  font-family: var(--font-sans);
  font-size: clamp(13px, 3.2cqw, 15px);
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--color-text-300);
  line-height: 1.45;
}

.pp-stamp {
  position: absolute;
  right: 9%;
  top: 6.5%;
  width: 16%;
  aspect-ratio: 1 / 1.2;
  background: var(--ac);
  outline: 3px solid #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6%;
  color: #ffffff;
  font-family: var(--font-sans);
  font-size: clamp(9px, 2.5cqw, 12px);
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 3px 8px rgba(21, 28, 40, 0.16);
  transform: rotate(3deg);

  svg {
    width: 46%;
  }
}

.pp-dear {
  margin-top: calc(30% - 70px);
  margin-bottom: 0;
  font-family: var(--font-sans);
  font-weight: 700;
  font-size: clamp(24px, 7cqw, 31px);
  line-height: 30px;
  color: var(--color-text-400);
}

.pp-msg {
  all: unset;
  display: block;
  width: 100%;
  flex: 1;
  min-height: 0;
  margin-top: 0;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: clamp(20px, 5.8cqw, 26px);
  line-height: 30px;
  color: var(--color-text-400);
  resize: none;
  white-space: pre-wrap;
  overflow: auto;

  &::placeholder {
    color: rgba(21, 28, 40, 0.35);
  }

  &:focus-visible {
    outline: none;
  }
}

.pp-row {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.pp-in {
  all: unset;
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  height: 36px;
  border-bottom: 1.5px dashed rgba(21, 28, 40, 0.26);
  font-family: var(--font-sans);
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-400);
  padding: 0 2px;
  transition: border-color 0.2s ease;

  &::placeholder {
    color: rgba(21, 28, 40, 0.42);
  }

  &:focus {
    border-bottom-color: var(--ac);
  }
}

.pp-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
}

.pp-err {
  font-size: 12.5px;
  font-weight: 600;
  color: #b91c1c;
  min-height: 1em;
}

.pp-send {
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 18px 0 16px;
  border-radius: 999px;
  background: var(--color-text-400);
  color: #ffffff;
  font-family: var(--font-sans);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.02em;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 10px 22px -10px rgba(21, 28, 40, 0.65);
  transition: transform 0.25s cubic-bezier(0.3, 1.6, 0.5, 1), background-color 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    background: var(--ac);

    svg {
      transform: translate(3px, -3px) rotate(-6deg);
    }
  }

  svg {
    width: 17px;
    height: 17px;
    transition: transform 0.35s cubic-bezier(0.3, 1.6, 0.5, 1);
  }

  &:focus-visible {
    outline: 2px solid var(--ac);
    outline-offset: 3px;
  }
}

.pp-sent {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 14px;
  padding: 10%;
  border-radius: var(--radius-xl);
  background: var(--color-beige-500);
  color: var(--color-text-400);
  border: 1.5px solid var(--color-beige-700);
  animation: pp-in 0.7s cubic-bezier(0.2, 0.9, 0.2, 1) both;

  h3 {
    margin: 0;
    font-family: var(--font-sans);
    font-weight: 800;
    letter-spacing: -0.02em;
    font-size: clamp(26px, 7.2cqw, 34px);
    line-height: 1.1;
  }

  p {
    margin: 0;
    font-size: 19px;
    line-height: 1.45;
    color: var(--color-text-300);
    max-width: 30ch;
  }
}

@keyframes pp-in {
  from {
    opacity: 0;
    transform: scale(0.94) translateY(10px);
  }
}

.pp-dots {
  display: flex;
  gap: 6px;

  i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--ac);
    opacity: 0.25;
    animation: pp-dot 1.4s ease-in-out infinite;

    &:nth-child(2) {
      animation-delay: 0.15s;
    }

    &:nth-child(3) {
      animation-delay: 0.3s;
    }
  }
}

@keyframes pp-dot {
  40% {
    opacity: 1;
    transform: translateY(-3px);
  }
}

.pp-again {
  all: unset;
  cursor: pointer;
  margin-top: 6px;
  font-family: var(--font-sans);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.02em;
  padding: 10px 20px;
  border-radius: 999px;
  background: var(--ac);
  color: #ffffff;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.88;
  }

  &:focus-visible {
    outline: 2px solid var(--ac);
    outline-offset: 3px;
  }
}
</style>
