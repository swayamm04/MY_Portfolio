"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import * as THREE from "three";
import "@/styles/photography.css";

interface PhotoPrint {
  i: number;
  src: string;
  title: string;
  artist: string;
  year: number;
  desc: string;
}

const PHOTO_DATA: Array<[string, string, number, string]> = [
  ["/images/1.png", "Nature's Beauty", 2024, "Sunlight filtering through quiet foliage in natural balance"],
  ["/images/2.jpg", "Scenic Landscape", 2024, "Expansive horizons framed under soft shifting skies"],
  ["/images/3.jpg", "Urban Architecture", 2023, "Crisp lines and geometric rhythms across modern stone and steel"],
  ["/images/4.jpg", "Natural Wonders", 2024, "Untouched terrain captured in still atmospheric light"],
  ["/images/5.jpg", "City Life", 2023, "Fleeting motion and candid geometry from bustling streets"],
  ["/images/6.jpg", "Serene Moments", 2024, "A calm composition shaped by shadow, reflection, and stillness"],
  ["/images/7.jpg", "Artistic Vision", 2023, "Minimal form and warm contrast arranged with quiet intent"],
  ["/images/8.jpg", "Captured Memories", 2024, "A passing moment preserved in rich tonal detail"],
  ["/images/9.jpg", "Beautiful Scenes", 2024, "Layered depth and natural color unfolding across the frame"],
  ["/images/10.jpg", "Photographic Art", 2024, "Sculpted highlights and deep shadows in fine balance"],
  ["/images/11.jpg", "Visual Storytelling", 2023, "Every detail arranged to invite a closer look"],
  ["/images/12.jpg", "Creative Expression", 2024, "Color and texture composed with an expressive eye"],
  ["/images/13.jpg", "Timeless Moments", 2023, "A quiet frame suspended outside the rush of time"],
  ["/images/14.jpg", "Natural Elegance", 2024, "Graceful organic forms bathed in gentle evening warmth"],
  ["/images/15.jpg", "Urban Exploration", 2023, "Unseen corners of the city revealed through perspective"],
  ["/images/16.jpg", "Scenic Views", 2024, "Distant ridges and open air drawn into clean proportion"],
  ["/images/17.jpg", "Photographic Journey", 2024, "Notes from the road translated into light and grain"],
  ["/images/18.jpg", "Artistic Capture", 2023, "Focused framing that turns everyday scenery into study"],
  ["/images/19.jpg", "Visual Poetry", 2024, "Soft transitions and quiet mood rendered in crisp detail"],
  ["/images/20.jpg", "Creative Vision", 2024, "Balanced contrast and composition from an intimate angle"],
  ["/images/21.jpg", "Photography Masterpiece", 2024, "A signature study of light, atmosphere, and form"],
];

const PRINTS: PhotoPrint[] = PHOTO_DATA.map((p, i) => ({
  i,
  src: p[0],
  title: p[1],
  artist: "Khushan Gowda GH",
  year: p[2],
  desc: `${p[3]}, captured by Khushan Gowda GH.`,
}));

interface FrameItem {
  slot: number;
  idx: number;
  side: "out" | "in";
  a: number;
  group: THREE.Group;
  print: THREE.Mesh;
}

interface Pose {
  th: number;
  r: number;
  yaw: number;
  y: number;
  pitch: number;
}

export default function PhotographyGallery() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    document.body.classList.add("photo-hall-body");

    const $ = <T extends Element = HTMLElement>(sel: string) =>
      root.querySelector<T>(sel);
    const $$ = <T extends Element = HTMLElement>(sel: string) =>
      Array.from(root.querySelectorAll<T>(sel));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = {
      expo: (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
      out3: (t: number) => 1 - Math.pow(1 - t, 3),
      inout: (t: number) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    };

    const artEls = new Set<HTMLElement>();
    function cssArt(el: HTMLElement | null, i: number) {
      if (!el) return;
      const print = PRINTS[i];
      if (!print) return;
      el.style.backgroundImage = `url("${print.src}")`;
      el.style.backgroundSize = "cover";
      el.style.backgroundPosition = "center";
    }
    function bindArt(el: HTMLElement | null, i: number) {
      if (!el) return;
      el.dataset.art = String(i);
      artEls.add(el);
      cssArt(el, i);
    }
    function refreshArt() {
      artEls.forEach((el) => {
        if (el.isConnected) cssArt(el, Number(el.dataset.art));
      });
    }

    /* ---------------- three.js room ---------------- */
    const canvas = $<HTMLCanvasElement>("#gl");
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    const WALL = new THREE.Color("#26232C");
    scene.background = WALL.clone();
    scene.fog = new THREE.Fog(new THREE.Color("#26232C"), 10, 46);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 100);

    const R = 18;
    const RIN = 12.2;
    const H = 6.2;
    const N = 36;
    const STEP = (Math.PI * 2) / N;
    const PW = 1.36;
    const PH = PW * (763 / 567);
    const PY = 1.95;

    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];
    const disposableTexs: THREE.Texture[] = [];

    scene.add(new THREE.HemisphereLight(0xfffdf6, 0xe9cfa6, 1.55));
    scene.add(new THREE.AmbientLight(0xfff6e6, 0.55));

    function gradTex(
      stops: Array<[number, string]>,
      w = 4,
      h = 256,
      horiz = false
    ) {
      const c = document.createElement("canvas");
      c.width = horiz ? h : w;
      c.height = horiz ? w : h;
      const x = c.getContext("2d")!;
      const g = horiz
        ? x.createLinearGradient(0, 0, c.width, 0)
        : x.createLinearGradient(0, 0, 0, c.height);
      stops.forEach(([o, col]) => g.addColorStop(o, col));
      x.fillStyle = g;
      x.fillRect(0, 0, c.width, c.height);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      disposableTexs.push(t);
      return t;
    }

    const outerGeo = new THREE.CylinderGeometry(R, R, H, 160, 1, true);
    const outerMat = new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      map: gradTex([
        [0, "#1C1A21"],
        [0.2, "#2A2730"],
        [0.6, "#2A2730"],
        [0.86, "#25222B"],
        [1, "#18161C"],
      ]),
    });
    disposableGeos.push(outerGeo);
    disposableMats.push(outerMat);
    const outerWall = new THREE.Mesh(outerGeo, outerMat);
    outerWall.position.y = H / 2;
    scene.add(outerWall);

    const innerGeo = new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true);
    const innerMat = new THREE.MeshBasicMaterial({
      map: gradTex([
        [0, "#1E1C23"],
        [0.3, "#2E2B35"],
        [0.8, "#2A2730"],
        [1, "#1A181F"],
      ]),
    });
    disposableGeos.push(innerGeo);
    disposableMats.push(innerMat);
    const innerWall = new THREE.Mesh(innerGeo, innerMat);
    innerWall.position.y = H / 2;
    scene.add(innerWall);

    function floorTex() {
      const c = document.createElement("canvas");
      c.width = c.height = 1024;
      const x = c.getContext("2d")!;
      const g = x.createRadialGradient(
        512,
        512,
        (512 * RIN) / R,
        512,
        512,
        512
      );
      g.addColorStop(0, "#16141A");
      g.addColorStop(0.55, "#1F1D24");
      g.addColorStop(1, "#18161C");
      x.fillStyle = g;
      x.fillRect(0, 0, 1024, 1024);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      disposableTexs.push(t);
      return t;
    }

    const floorGeo = new THREE.CircleGeometry(R, 160);
    const floorMat = new THREE.MeshBasicMaterial({ map: floorTex() });
    disposableGeos.push(floorGeo);
    disposableMats.push(floorMat);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceilGeo = new THREE.CircleGeometry(R, 160);
    const ceilMat = new THREE.MeshBasicMaterial({
      color: "#211E26",
      side: THREE.BackSide,
    });
    disposableGeos.push(ceilGeo);
    disposableMats.push(ceilMat);
    const ceil = new THREE.Mesh(ceilGeo, ceilMat);
    ceil.rotation.x = -Math.PI / 2;
    ceil.position.y = H;
    scene.add(ceil);

    function radial(inner: string, outer: string, a: number) {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const x = c.getContext("2d")!;
      const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, inner);
      g.addColorStop(a, inner);
      g.addColorStop(1, outer);
      x.fillStyle = g;
      x.fillRect(0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      disposableTexs.push(t);
      return t;
    }

    function topGlowTex(rgb: string, a: number) {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 512;
      const x = c.getContext("2d")!;
      x.save();
      x.translate(128, 186);
      x.scale(1, 1.3);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 128);
      g.addColorStop(0, `rgba(${rgb},${a})`);
      g.addColorStop(0.32, `rgba(${rgb},${a * 0.62})`);
      g.addColorStop(0.66, `rgba(${rgb},${a * 0.2})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      x.fillStyle = g;
      x.fillRect(-128, -186, 256, 512);
      x.restore();
      x.globalCompositeOperation = "destination-in";
      const v = x.createLinearGradient(0, 0, 0, 512);
      v.addColorStop(0, "rgba(0,0,0,1)");
      v.addColorStop(0.4, "rgba(0,0,0,1)");
      v.addColorStop(0.7, "rgba(0,0,0,.16)");
      v.addColorStop(0.9, "rgba(0,0,0,0)");
      x.fillStyle = v;
      x.fillRect(0, 0, 256, 512);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      disposableTexs.push(t);
      return t;
    }

    const topGlow = topGlowTex("255,196,120", 0.95);
    const shadowTex = radial("rgba(0,0,0,0.5)", "rgba(0,0,0,0)", 0.25);

    const ready = { art: false, fonts: false };
    let started = false;
    let intro: { t0: number; dur: number; from: Pose; to: Pose } | null = null;
    let disposed = false;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    let loadedTexCount = 0;

    function createPhotoTexture(src: string) {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 688;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#2A2730";
      ctx.fillRect(0, 0, c.width, c.height);

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, maxAniso);
      disposableTexs.push(tex);

      const img = new Image();
      img.src = src;
      img.onload = () => {
        if (disposed) return;
        const iw = img.naturalWidth || c.width;
        const ih = img.naturalHeight || c.height;
        const targetRatio = c.width / c.height;
        const imgRatio = iw / ih;
        let sx = 0;
        let sy = 0;
        let sw = iw;
        let sh = ih;
        if (imgRatio > targetRatio) {
          sw = ih * targetRatio;
          sx = (iw - sw) / 2;
        } else {
          sh = iw / targetRatio;
          sy = (ih - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
        tex.needsUpdate = true;

        loadedTexCount += 1;
        if (loadedTexCount >= 4) {
          ready.art = true;
          maybeStart();
        }
      };
      img.onerror = () => {
        if (disposed) return;
        loadedTexCount += 1;
        if (loadedTexCount >= 4) {
          ready.art = true;
          maybeStart();
        }
      };

      return tex;
    }

    const printTexs = PRINTS.map((p) => createPhotoTexture(p.src));

    function labelTex(p: PhotoPrint) {
      const c = document.createElement("canvas");
      c.width = 640;
      c.height = 260;
      const x = c.getContext("2d")!;
      x.fillStyle = "#F2ECE2";
      x.font = "500 52px Newsreader";
      x.fillText(p.artist, 30, 82);
      x.font = "italic 400 50px Newsreader";
      x.fillText(p.title, 30, 150);
      x.font = '400 30px "DM Mono"';
      x.globalAlpha = 0.7;
      x.fillText(`${p.year} · PHOTO`, 30, 215);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      disposableTexs.push(t);
      return t;
    }

    const frames: FrameItem[] = [];
    const frameMat = new THREE.MeshBasicMaterial({ color: "#B8893E" });
    const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
    const printGeo = new THREE.PlaneGeometry(PW, PH);
    disposableMats.push(frameMat);
    disposableGeos.push(frameGeo, printGeo);

    const GLOW_W = PW * 1.75;
    const GLOW_H = PH * 1.6;
    const GLOW_Y = PY + PH * 0.276;

    function bentPlane(w: number, h: number, rr: number, sign: number) {
      const geo = new THREE.PlaneGeometry(w, h, 32, 1);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        p.setZ(i, sign * (rr - Math.sqrt(rr * rr - x * x)));
      }
      p.needsUpdate = true;
      disposableGeos.push(geo);
      return geo;
    }

    const haloGeoOut = bentPlane(GLOW_W, GLOW_H, R - 0.02, 1);
    const haloGeoIn = bentPlane(GLOW_W, GLOW_H, RIN + 0.02, -1);
    const shadowGeo = new THREE.PlaneGeometry(PW * 1.25, PH * 1.18);
    const labelGeo = new THREE.PlaneGeometry(0.92, (0.92 * 260) / 640);
    disposableGeos.push(shadowGeo, labelGeo);

    const slotAngle = (s: number) => s * STEP;

    function buildFrames() {
      const labels = PRINTS.map(labelTex);
      const NI = 24;
      const list: Array<{ side: "out" | "in"; a: number; idx: number }> = [];
      for (let s = 0; s < N; s++) {
        list.push({ side: "out", a: slotAngle(s), idx: s % PRINTS.length });
      }
      for (let k = 0; k < NI; k++) {
        list.push({
          side: "in",
          a: ((k + 0.5) * Math.PI * 2) / NI,
          idx: (k + 7) % PRINTS.length,
        });
      }

      list.forEach(({ side, a, idx }, s) => {
        const g = new THREE.Group();
        const rr = side === "out" ? R - 0.02 : RIN + 0.02;
        g.position.set(rr * Math.cos(a), 0, rr * Math.sin(a));
        if (side === "out") g.lookAt(0, 0, 0);
        else g.lookAt(2 * g.position.x, 0, 2 * g.position.z);

        const haloMat = new THREE.MeshBasicMaterial({
          map: topGlow,
          transparent: true,
          depthWrite: false,
          fog: true,
        });
        disposableMats.push(haloMat);
        const halo = new THREE.Mesh(
          side === "out" ? haloGeoOut : haloGeoIn,
          haloMat
        );
        halo.position.set(0, GLOW_Y, 0.005);
        g.add(halo);

        const shMat = new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
        });
        disposableMats.push(shMat);
        const sh = new THREE.Mesh(shadowGeo, shMat);
        sh.position.set(0.05, PY - 0.06, 0.01);
        g.add(sh);

        const fr = new THREE.Mesh(frameGeo, frameMat);
        fr.position.set(0, PY, 0.045);
        g.add(fr);

        const prMat = new THREE.MeshBasicMaterial({ map: printTexs[idx] });
        disposableMats.push(prMat);
        const pr = new THREE.Mesh(printGeo, prMat);
        pr.position.set(0, PY, 0.077);
        g.add(pr);
        pr.userData.slot = s;

        const lbMat = new THREE.MeshBasicMaterial({
          map: labels[idx],
          transparent: true,
        });
        disposableMats.push(lbMat);
        const lb = new THREE.Mesh(labelGeo, lbMat);
        lb.position.set(-PW / 2 + 0.46, PY - PH / 2 - 0.42, 0.02);
        g.add(lb);

        scene.add(g);
        frames.push({ slot: s, idx, side, a, group: g, print: pr });
      });
    }

    /* ---------------- camera poses ---------------- */
    const WALK = { r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };
    const FOCUS = { r: R - 4.26, yaw: Math.PI / 2, y: PY - 0.52, pitch: 0 };
    const FOCUS_IN = {
      r: RIN + 4.26,
      yaw: -Math.PI / 2,
      y: PY - 0.52,
      pitch: 0,
    };
    const SMALL = window.matchMedia(
      "(max-width:819px), (orientation:portrait) and (max-width:1100px), (orientation:landscape) and (max-height:500px)"
    );
    const isMobile = () => SMALL.matches;
    const portrait = () => SMALL.matches && window.innerWidth < window.innerHeight;
    const D = () => (portrait() ? 0.14 + STEP * 0.9 : 0.14);
    const WALK_M = { r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 };
    const FOCUS_M = { r: R - 5.2, yaw: Math.PI / 2, y: PY - 1.05, pitch: 0 };
    const FOCUS_M_IN = {
      r: RIN + 5.2,
      yaw: -Math.PI / 2,
      y: PY - 1.05,
      pitch: 0,
    };

    function poseFor(kind: "walk" | "focus", th: number, side: "out" | "in" = "out"): Pose {
      const inn = side === "in";
      const base =
        kind === "walk"
          ? portrait()
            ? WALK_M
            : WALK
          : portrait()
          ? inn
            ? FOCUS_M_IN
            : FOCUS_M
          : inn
          ? FOCUS_IN
          : FOCUS;
      return { th, ...base };
    }

    const tmpV = new THREE.Vector3();
    const tmpL = new THREE.Vector3();

    function applyPose(p: Pose) {
      const c = Math.cos(p.th);
      const s = Math.sin(p.th);
      camera.position.set(p.r * c, p.y, p.r * s);
      const tx = s;
      const tz = -c;
      const dx = Math.cos(p.yaw) * tx + Math.sin(p.yaw) * c;
      const dz = Math.cos(p.yaw) * tz + Math.sin(p.yaw) * s;
      tmpL.set(camera.position.x + dx, p.y + p.pitch, camera.position.z + dz);
      camera.lookAt(tmpL);
    }

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const glidePose = (a: Pose, b: Pose, t: number): Pose => {
      const m = 1 - Math.pow(1 - t, 4);
      const q = 1 - Math.pow(1 - t, 2);
      const c = 1 - Math.pow(1 - t, 3);
      return {
        th: lerp(a.th, b.th, m),
        r: lerp(a.r, b.r, c),
        yaw: lerp(a.yaw, b.yaw, q),
        y: lerp(a.y, b.y, c),
        pitch: lerp(a.pitch, b.pitch, c),
      };
    };
    const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
      th: lerp(a.th, b.th, t),
      r: lerp(a.r, b.r, t),
      yaw: lerp(a.yaw, b.yaw, t),
      y: lerp(a.y, b.y, t),
      pitch: lerp(a.pitch, b.pitch, t),
    });

    /* ---------------- state ---------------- */
    const st: {
      mode: "walk" | "glide" | "focus" | "page" | "list";
      th: number;
      thTarget: number;
      glide: {
        from: Pose;
        to: Pose;
        t0: number;
        dur: number;
        then?: () => void;
      } | null;
      focusSlot: number;
      pose: Pose;
      current: number;
    } = {
      mode: "walk",
      th: 0,
      thTarget: 0,
      glide: null,
      focusSlot: -1,
      pose: { th: 0, ...WALK },
      current: 0,
    };

    const TAU_WALK = 0.36;
    const GLIDE = reduce ? 0 : 0.95;

    function walkPose() {
      return poseFor("walk", st.th);
    }

    function startGlide(to: Pose, then?: () => void) {
      st.glide = {
        from: { ...st.pose },
        to,
        t0: performance.now(),
        dur: GLIDE * 1000,
        then,
      };
      st.mode = "glide";
    }

    const hintEl = $("#hint");
    const pillEl = $("#pill");

    function setHint(focus: boolean) {
      if (!hintEl) return;
      const spans = hintEl.querySelectorAll(".mask>span");
      if (spans[0]) {
        spans[0].textContent = focus
          ? "Click the photo to open it"
          : "Scroll or drag to walk round";
      }
      if (spans[1]) {
        spans[1].textContent = focus
          ? "Esc or click away to step back"
          : "Click a photo to look closer";
      }
    }

    function focusSlot(s: number) {
      const f = frames[s];
      if (!f) return;
      let a = f.a;
      while (a - st.pose.th > Math.PI) a -= Math.PI * 2;
      while (a - st.pose.th < -Math.PI) a += Math.PI * 2;
      st.focusSlot = s;
      st.current = f.idx;
      setHint(true);
      startGlide(poseFor("focus", a, f.side), () => {
        st.mode = "focus";
        st.th = st.thTarget = a + D();
      });
    }

    function stepBack() {
      if (st.mode !== "focus") return;
      st.th = st.thTarget = st.pose.th + D();
      setHint(false);
      pillEl?.classList.remove("on");
      startGlide(walkPose(), () => {
        st.mode = "walk";
        st.focusSlot = -1;
      });
    }

    /* ---------------- input ---------------- */
    const gal = $("#gallery")!;
    const page = $("#page")!;
    const list = $("#list")!;
    const pimg = $("#pimg")!;
    const pright = $("#pright")!;
    const coll = $("#coll")!;
    const pmeta = $(".pmeta")!;

    const pageOpen = () => st.mode === "page";
    const WHEEL_K = 0.0016;

    const onWheel = (e: WheelEvent) => {
      if (st.mode === "page" || st.mode === "list" || pageOpen()) return;
      e.preventDefault();
      if (st.mode === "focus") {
        stepBack();
        return;
      }
      if (st.mode !== "walk") return;
      const d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      st.thTarget -= d * WHEEL_K;
    };
    window.addEventListener("wheel", onWheel, { passive: false });

    let drag: {
      x: number;
      y: number;
      th: number;
      moved: boolean;
      id: number;
    } | null = null;
    const pointer = { x: -1, y: -1 };
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const printMeshes = () => frames.map((f) => f.print);
    function pick(x: number, y: number) {
      ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(printMeshes(), false)[0];
      return hit ? (hit.object.userData.slot as number) : -1;
    }

    const onPointerDown = (e: PointerEvent) => {
      drag = {
        x: e.clientX,
        y: e.clientY,
        th: st.thTarget,
        moved: false,
        id: e.pointerId,
      };
    };
    gal.addEventListener("pointerdown", onPointerDown);

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 6 && !drag.moved) {
        drag.moved = true;
        gal.classList.add("dragging");
        if (st.mode === "focus") {
          stepBack();
          drag = null;
          gal.classList.remove("dragging");
          return;
        }
      }
      if (drag.moved && st.mode === "walk") {
        st.thTarget =
          drag.th +
          (Math.abs(dx) > Math.abs(dy) ? dx : dy) *
            (isMobile() ? 0.0042 : 0.0022);
      }
    };
    window.addEventListener("pointermove", onPointerMove);

    const onPointerUp = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const wasDrag = drag.moved;
      drag = null;
      gal.classList.remove("dragging");
      if (wasDrag) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest(".gui button,.gui a,.nav,#page,#list,.drawer")) {
        return;
      }
      const s = pick(e.clientX, e.clientY);
      if (st.mode === "walk" && s >= 0) focusSlot(s);
      else if (st.mode === "focus") {
        if (s === st.focusSlot) openPrint();
        else if (s >= 0) focusSlot(s);
        else stepBack();
      }
    };
    window.addEventListener("pointerup", onPointerUp);

    function stepPrint(d: number) {
      st.thTarget =
        (Math.round((st.thTarget - D()) / STEP) - d) * STEP + D();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && st.mode === "focus") {
        stepBack();
      }
      if (
        st.mode === "walk" &&
        (e.key === "ArrowRight" ||
          e.key === "ArrowLeft" ||
          e.key === "ArrowDown" ||
          e.key === "ArrowUp")
      ) {
        stepPrint(
          e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);

    $("#next")?.addEventListener("click", () => {
      if (st.mode === "focus") stepBack();
      stepPrint(1);
    });
    $("#prev")?.addEventListener("click", () => {
      if (st.mode === "focus") stepBack();
      stepPrint(-1);
    });

    function projectSlot(s: number) {
      const f = frames[s];
      const pts: Array<[number, number]> = [
        [-PW / 2, PY + PH / 2],
        [PW / 2, PY + PH / 2],
        [-PW / 2, PY - PH / 2],
        [PW / 2, PY - PH / 2],
      ];
      let x0 = 1e9;
      let y0 = 1e9;
      let x1 = -1e9;
      let y1 = -1e9;
      pts.forEach(([px, py]) => {
        tmpV.set(px, py, 0.08);
        f.group.localToWorld(tmpV);
        tmpV.project(camera);
        const sx = ((tmpV.x + 1) / 2) * window.innerWidth;
        const sy = ((1 - tmpV.y) / 2) * window.innerHeight;
        x0 = Math.min(x0, sx);
        x1 = Math.max(x1, sx);
        y0 = Math.min(y0, sy);
        y1 = Math.max(y1, sy);
      });
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }

    /* ---------------- print page ---------------- */
    let detailTimer = 0;

    function fillPage(i: number) {
      const p = PRINTS[i];
      st.current = i;
      $("#ptitle")!.textContent = p.title;
      $("#pdesc")!.textContent = p.desc;
      $("#pYear")!.textContent = String(p.year);
      $("#pIndex")!.textContent = `${i + 1} / ${PRINTS.length}`;
      const cards = $("#cards")!;
      cards.innerHTML = "";
      for (let k = 0; k < 4; k++) {
        cards.appendChild(card((i + k + 1) % PRINTS.length));
      }
    }

    function card(i: number) {
      const p = PRINTS[i];
      const b = document.createElement("button");
      b.className = "card";
      b.innerHTML = `<i></i><b>${p.title}</b>`;
      b.addEventListener("click", () =>
        openFromCard(i, b.querySelector("i")!)
      );
      requestAnimationFrame(() => bindArt(b.querySelector("i"), i));
      return b;
    }

    function showDetails(delay: number) {
      window.clearTimeout(detailTimer);
      [pright, coll, pmeta].forEach((el) => {
        el.style.transition = "none";
        el.style.opacity = "0";
      });
      detailTimer = window.setTimeout(() => {
        [pright, coll, pmeta].forEach((el) => {
          el.style.transition = "opacity .15s ease";
          el.style.opacity = "1";
        });
      }, reduce ? 0 : delay);
    }

    function fly(
      fromRect: { x: number; y: number; w: number; h: number },
      i: number,
      dur: number
    ) {
      const fl = document.createElement("div");
      fl.className = "flyer";
      document.body.appendChild(fl);
      const to = pimg.getBoundingClientRect();
      fl.style.width = `${to.width}px`;
      fl.style.height = `${to.height}px`;
      bindArt(fl, i);
      const sx = fromRect.w / to.width;
      const sy = fromRect.h / to.height;
      pimg.classList.add("ghost");
      const a = fl.animate(
        [
          {
            transform: `translate(${fromRect.x}px,${fromRect.y}px) scale(${sx},${sy})`,
          },
          { transform: `translate(${to.left}px,${to.top}px) scale(1,1)` },
        ],
        {
          duration: reduce ? 0 : dur,
          easing: "cubic-bezier(.25,.75,.25,1)",
          fill: "forwards",
        }
      );
      a.onfinish = () => {
        pimg.classList.remove("ghost");
        fl.remove();
        artEls.delete(fl);
      };
    }

    function setToggle(v: string) {
      $$<HTMLButtonElement>("#toggle button").forEach((b) =>
        b.classList.toggle("on", b.dataset.go === v)
      );
    }

    function openPrint() {
      const s = st.focusSlot;
      const f = frames[s];
      if (!f) return;
      const i = f.idx;
      const rect = projectSlot(s);
      pillEl?.classList.remove("on");
      st.mode = "page";
      page.scrollTop = 0;
      fillPage(i);
      page.style.transition = "none";
      page.classList.add("on");
      page.style.opacity = "0";
      bindArt(pimg, i);
      requestAnimationFrame(() => {
        page.style.transition = reduce ? "none" : "opacity .3s ease";
        page.style.opacity = "1";
      });
      fly(rect, i, 300);
      showDetails(1000);
      setToggle("gallery");
    }

    function openFromCard(i: number, el: HTMLElement) {
      const r = el.getBoundingClientRect();
      if (st.mode === "list") {
        list.classList.remove("on");
      }
      st.mode = "page";
      page.classList.add("on");
      page.style.opacity = "1";
      fillPage(i);
      bindArt(pimg, i);
      page.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      fly({ x: r.left, y: r.top, w: r.width, h: r.height }, i, 300);
      showDetails(1000);
    }

    function backToGallery() {
      list.classList.remove("on");
      if (st.mode === "page") {
        page.style.transition = reduce ? "none" : "opacity .3s ease";
        page.style.opacity = "0";
        window.setTimeout(() => page.classList.remove("on"), reduce ? 0 : 300);
      }
      const here = ((st.th % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      let s =
        frames
          .filter((f) => f.side === "out" && f.idx === st.current)
          .sort((p, q) => Math.abs(p.a - here) - Math.abs(q.a - here))[0]
          ?.slot ?? -1;
      if (s < 0) s = st.current;
      st.mode = "walk";
      st.pose = walkPose();
      focusSlot(s);
      setToggle("gallery");
    }

    function openList() {
      if (st.mode === "page") {
        page.style.opacity = "0";
        window.setTimeout(() => page.classList.remove("on"), 300);
      }
      pillEl?.classList.remove("on");
      st.mode = "list";
      list.classList.add("on");
      setToggle("list");
    }

    $$<HTMLElement>("[data-go]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        if (a.dataset.go === "list") openList();
        else backToGallery();
      });
    });

    const lc = $("#lcards")!;
    lc.innerHTML = "";
    PRINTS.forEach((p) => lc.appendChild(card(p.i)));

    /* ---------------- entrance ---------------- */
    const masks = [
      ...$$<HTMLElement>(".gui .mask>span"),
      ...$$<HTMLElement>(".nav>*"),
    ];
    masks.forEach((el) => {
      el.style.opacity = "0";
    });

    function maybeStart() {
      if (started || !ready.art || !ready.fonts || disposed) return;
      started = true;
      if (!frames.length) buildFrames();
      const end = poseFor("walk", st.th);
      st.pose = {
        ...end,
        th: end.th + (reduce ? 0 : 0.16),
        r: end.r - (reduce ? 0 : 0.35),
      };
      intro = {
        t0: performance.now(),
        dur: reduce ? 0 : 1400,
        from: { ...st.pose },
        to: end,
      };
      $("#veil")?.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reduce ? 0 : 900,
        easing: "ease-out",
        fill: "forwards",
      });
      masks.forEach((el, k) => {
        const isText = el.parentElement?.classList.contains("mask");
        el.style.opacity = "";
        el.animate(
          isText
            ? [{ transform: "translateY(105%)" }, { transform: "none" }]
            : [{ opacity: 0 }, { opacity: 1 }],
          {
            duration: reduce ? 0 : 1000,
            delay: reduce ? 0 : 250 + k * 60,
            easing: "cubic-bezier(.2,.7,.2,1)",
            fill: "backwards",
          }
        );
      });
    }

    document.fonts.ready.then(() => {
      ready.fonts = true;
      maybeStart();
    });
    const failsafeTimer = window.setTimeout(() => {
      ready.art = ready.fonts = true;
      maybeStart();
    }, 4000);

    /* ---------------- loop ---------------- */
    st.th = st.thTarget = slotAngle(0) + D();
    st.pose = walkPose();
    let last = performance.now();

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 1 ? 70 : 56;
      camera.updateProjectionMatrix();
      refreshArt();
    }
    window.addEventListener("resize", resize);
    resize();

    function placeEnter() {
      const e = $<HTMLElement>(".enter");
      const h = $<HTMLElement>(".headline");
      const cap = $<HTMLElement>(".cap");
      if (!e || !h || !cap) return;
      if (getComputedStyle(e).position !== "absolute") {
        e.style.left = "";
        return;
      }
      const hr = h.getBoundingClientRect();
      const cr = cap.getBoundingClientRect();
      e.style.left = `${
        hr.right -
        cr.left +
        26 * Math.min(window.innerWidth / 1440, window.innerHeight / 900)
      }px`;
    }
    window.addEventListener("resize", placeEnter);
    document.fonts.ready.then(placeEnter);
    placeEnter();

    let rafId = 0;
    function tick(now: number) {
      if (disposed) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      document.body.classList.toggle(
        "paged",
        st.mode === "page" || st.mode === "list"
      );

      if (intro) {
        const t = intro.dur ? Math.min(1, (now - intro.t0) / intro.dur) : 1;
        st.pose = mixPose(intro.from, intro.to, ease.expo(t));
        if (t >= 1) intro = null;
      } else if (st.mode === "walk") {
        const k = reduce ? 1 : 1 - Math.exp(-dt / TAU_WALK);
        st.th += (st.thTarget - st.th) * k;
        st.pose = walkPose();
      } else if (st.mode === "glide" && st.glide) {
        const g = st.glide;
        const t = g.dur ? Math.min(1, (now - g.t0) / g.dur) : 1;
        st.pose = glidePose(g.from, g.to, t);
        if (t >= 1) {
          st.glide = null;
          if (g.then) g.then();
        }
      }

      if (st.mode !== "page" && st.mode !== "list" && started) {
        applyPose(st.pose);
        if (st.mode === "focus" && pointer.x >= 0 && !isMobile()) {
          const s = pick(pointer.x, pointer.y);
          const on = s === st.focusSlot;
          pillEl?.classList.toggle("on", on);
          if (on && pillEl) {
            pillEl.style.transform = `translate(${pointer.x}px,${pointer.y}px) translate(-50%,-50%)`;
          }
          gal.style.cursor = s >= 0 ? "pointer" : "";
        } else if (st.mode === "focus" && isMobile()) {
          const r = projectSlot(st.focusSlot);
          pillEl?.classList.add("on");
          if (pillEl) {
            pillEl.style.transform = `translate(${r.x + r.w / 2}px,${
              r.y + r.h * 0.55
            }px) translate(-50%,-50%)`;
          }
        } else {
          pillEl?.classList.remove("on");
          if (st.mode === "walk" && pointer.x >= 0 && !drag) {
            gal.style.cursor = pick(pointer.x, pointer.y) >= 0 ? "pointer" : "";
          }
        }
        renderer.render(scene, camera);
      }
      rafId = window.requestAnimationFrame(tick);
    }
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(failsafeTimer);
      window.clearTimeout(detailTimer);
      window.removeEventListener("wheel", onWheel);
      gal.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", placeEnter);
      document
        .querySelectorAll("body > .flyer")
        .forEach((el) => el.remove());
      document.body.classList.remove("photo-hall-body", "paged");
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTexs.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div className="photo-hall-page" ref={rootRef}>
      <header className="nav">
        <Link className="logo" href="/">
          Khushan
        </Link>
        <nav className="links">
          <a href="#" data-go="gallery">
            Gallery
          </a>
          <a href="#" data-go="list">
            Collection
          </a>
          <Link href="/">Back to Portfolio</Link>
        </nav>
        <div className="nav-r">
          <Link className="icon back-icon" href="/" aria-label="Back to Portfolio">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M19 12H5m6-6-6 6 6 6" />
            </svg>
          </Link>
        </div>
      </header>

      <main id="gallery">
        <canvas id="gl"></canvas>
        <div id="veil"></div>
      </main>

      <div className="gui" id="gui">
        <div className="arrows">
          <button className="rbtn" id="prev" aria-label="Previous print">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M19 12H5m6-6-6 6 6 6" />
            </svg>
          </button>
          <button className="rbtn" id="next" aria-label="Next print">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
        </div>
        <p className="hint" id="hint">
          <span className="mask">
            <span>Scroll or drag to walk round</span>
          </span>
          <span className="mask">
            <span>Click a photo to look closer</span>
          </span>
        </p>
        <div className="toggle" id="toggle">
          <button className="on" data-go="gallery">
            GALLERY
          </button>
          <button data-go="list">LIST</button>
        </div>
        <div className="cap">
          <p className="kicker">
            <span className="mask">
              <span>YOU ARE WALKING PAST</span>
            </span>
          </p>
          <div className="headrow">
            <h1 className="headline">
              <span className="mask">
                <span>PHOTOGRAPHY</span>
              </span>
            </h1>
            <a href="#" className="enter" data-go="list">
              <span className="mask">
                <span>ENTER THE COLLECTION →</span>
              </span>
            </a>
          </div>
        </div>
      </div>
      <div className="pill" id="pill">
        VIEW PHOTO
      </div>

      <section id="page" aria-label="Photograph">
        <div className="pwrap">
          <div className="pgrid">
            <div className="pleft">
              <div className="pstick">
                <div className="pimg" id="pimg"></div>
                <div className="pmeta fade">
                  <span id="pIndex">1 / 21</span>
                  <span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3z" />
                      <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
                    </svg>
                    Exhibition View
                  </span>
                </div>
              </div>
            </div>
            <div className="pright fade" id="pright">
              <h2 className="ptitle" id="ptitle"></h2>
              <p className="pdesc" id="pdesc"></p>
              <div className="grp">
                <p className="glabel">
                  Year<em id="pYear">2024</em>
                </p>
              </div>
              <div className="grp">
                <p className="glabel">
                  Collection<em>Photography Showcase</em>
                </p>
              </div>
              <div className="buy">
                <button className="add" data-go="gallery">
                  ← BACK TO GALLERY
                </button>
              </div>
            </div>
          </div>
          <div className="coll fade" id="coll">
            <h2>EXPLORE THE COLLECTION</h2>
            <div className="cards" id="cards"></div>
          </div>
        </div>
      </section>

      <section id="list" aria-label="All works">
        <div className="lwrap">
          <h2>PHOTOGRAPHY — ALL WORKS</h2>
          <div className="cards" id="lcards"></div>
        </div>
      </section>
    </div>
  );
}
