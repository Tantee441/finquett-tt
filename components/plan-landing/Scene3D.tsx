"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { drawCal, drawGoal, drawLoan, drawPay, drawScreen } from "@/lib/plan-landing/canvas-cards";
import type { DayState } from "@/lib/plan-landing/finance-demo";

type Props = {
  days: DayState[];
  day: number;
  onFallback: () => void;
};

/** Three.js hero: a 3D phone showing the app's home screen, orbited by the bill calendar,
 * savings goal, debt payoff and salary-in cards. Everything here only mirrors `day`; it owns
 * no state of its own, so the whole scene can be torn down and rebuilt for free on remount. */
export function Scene3D({ days, day, onFallback }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setDayRef = useRef<(d: number) => void>(() => {});

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let raf = 0;
    const disposers: Array<() => void> = [];

    try {
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1.3, 0.1, 200);
      const C = (h: string) => new THREE.Color(h);
      const M = (h: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: C(h), roughness: 0.6, ...o });
      const world = new THREE.Group();
      scene.add(world);
      const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, p: THREE.Object3D = world) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z);
        m.castShadow = m.receiveShadow = true;
        p.add(m);
        return m;
      };
      const R = new THREE.Vector3(0.7071, 0, -0.7071);
      const F = new THREE.Vector3(0.7071, 0, 0.7071);
      const at = (a: number, b: number, y: number) => new THREE.Vector3().addScaledVector(R, a).addScaledVector(F, b).setY(y);

      const hemi = new THREE.HemisphereLight(C("#E6EEFF"), C("#9AA8C8"), 0.95);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight(C("#FFF4E6"), 1.5);
      sun.position.set(6, 16, 9);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 50 });
      sun.shadow.bias = -0.0005;
      sun.shadow.radius = 5;
      scene.add(sun);

      // plinth
      add(new THREE.CylinderGeometry(6.6, 6.2, 1.1, 96), M("#233C78", { roughness: 0.5 }), 0, -0.6, 0);
      add(new THREE.CylinderGeometry(6.68, 6.68, 0.16, 96), M("#E87B35", { roughness: 0.45 }), 0, -0.02, 0);
      add(new THREE.CylinderGeometry(6.55, 6.55, 0.18, 96), M("#F3F6FB", { roughness: 0.9 }), 0, 0.08, 0);
      add(new THREE.RingGeometry(3.2, 3.24, 96), new THREE.MeshBasicMaterial({ color: C("#C9D4E8") }), 0, 0.18, 0).rotation.x = -Math.PI / 2;
      add(new THREE.RingGeometry(5.0, 5.04, 96), new THREE.MeshBasicMaterial({ color: C("#DCE3EF") }), 0, 0.18, 0).rotation.x = -Math.PI / 2;

      const rounded = (w: number, h: number, r: number, depth: number, bevel = 0.05) => {
        const s = new THREE.Shape();
        const x = -w / 2;
        const y = -h / 2;
        s.moveTo(x + r, y);
        s.lineTo(x + w - r, y);
        s.quadraticCurveTo(x + w, y, x + w, y + r);
        s.lineTo(x + w, y + h - r);
        s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        s.lineTo(x + r, y + h);
        s.quadraticCurveTo(x, y + h, x, y + h - r);
        s.lineTo(x, y + r);
        s.quadraticCurveTo(x, y, x + r, y);
        const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 12 });
        g.translate(0, 0, -depth / 2);
        return g;
      };
      const roundedPlane = (w: number, h: number, r: number) => {
        const s = new THREE.Shape();
        const x = -w / 2;
        const y = -h / 2;
        s.moveTo(x + r, y);
        s.lineTo(x + w - r, y);
        s.quadraticCurveTo(x + w, y, x + w, y + r);
        s.lineTo(x + w, y + h - r);
        s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        s.lineTo(x + r, y + h);
        s.quadraticCurveTo(x, y + h, x, y + h - r);
        s.lineTo(x, y + r);
        s.quadraticCurveTo(x, y, x + r, y);
        const g = new THREE.ShapeGeometry(s, 12);
        const uv = g.attributes.uv;
        const p = g.attributes.position;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h);
        return g;
      };
      const tex = (c: HTMLCanvasElement) => {
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return t;
      };

      const mk = (w: number, h: number) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return c;
      };
      const screenCanvas = mk(600, 1240);
      const calCanvas = mk(520, 420);
      const goalCanvas = mk(520, 340);
      const loanCanvas = mk(520, 340);
      const payCanvas = mk(520, 240);

      const card = (canvasEl: HTMLCanvasElement, w: number, pos: THREE.Vector3, phase: number) => {
        const h = (w * canvasEl.height) / canvasEl.width;
        const g = new THREE.Group();
        g.position.copy(pos);
        g.rotation.set(0, Math.PI / 4, 0, "YXZ");
        g.rotation.x = -0.12;
        world.add(g);
        add(rounded(w, h, 0.22, 0.12), M("#FFFFFF", { roughness: 0.4 }), 0, 0, 0, g);
        const t = tex(canvasEl);
        const face = new THREE.Mesh(roundedPlane(w - 0.04, h - 0.04, 0.2), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
        face.position.z = 0.12;
        g.add(face);
        g.userData = { base: pos.y, phase, t };
        return g;
      };

      const phone = new THREE.Group();
      phone.position.copy(at(0, 0.6, 4.15));
      phone.rotation.set(-0.08, Math.PI / 4, 0, "YXZ");
      world.add(phone);
      add(rounded(3.6, 7.2, 0.56, 0.26, 0.1), M("#0B1A38", { roughness: 0.3, metalness: 0.4 }), 0, 0, 0, phone);
      const scrTex = tex(screenCanvas);
      const scr = new THREE.Mesh(roundedPlane(3.32, 6.84, 0.42), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }));
      scr.position.z = 0.24;
      phone.add(scr);
      add(new THREE.BoxGeometry(0.9, 0.18, 0.05), M("#0B1A38"), 0, 3.24, 0.25, phone);
      const notchPos = at(0, 0.6, 0.33);
      add(new THREE.CylinderGeometry(1.4, 1.55, 0.3, 48), M("#E3E9F5", { roughness: 0.5 }), notchPos.x, notchPos.y, notchPos.z);
      const glowPos = at(0, 1.6, 3);
      const glow = new THREE.PointLight(C("#9DB4EE"), 0, 6, 2);
      glow.position.copy(glowPos);
      world.add(glow);

      const cards = {
        cal: card(calCanvas, 3.8, at(-4.25, 1.9, 3.2), 0),
        goal: card(goalCanvas, 3.5, at(4.35, 1.9, 3.6), 1.4),
        loan: card(loanCanvas, 3.5, at(-3.6, -3.4, 6.9), 2.6),
        pay: card(payCanvas, 3.1, at(3.7, -3.4, 7.3), 3.8),
      };

      const coinMat = M("#F2A65A", { roughness: 0.3, metalness: 0.45, emissive: C("#E87B35"), emissiveIntensity: 0.15 });
      const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.13, 32);
      const stackAt = at(2.6, 4.4, 0.24);
      const stack = Array.from({ length: 18 }, (_, i) => add(coinGeo, coinMat, stackAt.x + Math.sin(i * 1.7) * 0.04, stackAt.y + i * 0.14, stackAt.z + Math.cos(i * 1.3) * 0.04));
      const stack2At = at(3.6, 4.6, 0.24);
      const stack2 = Array.from({ length: 8 }, (_, i) => add(coinGeo, coinMat, stack2At.x, stack2At.y + i * 0.14, stack2At.z));
      const blockAt = at(-2.4, -1.6, 0.17);
      const blocks = Array.from({ length: 9 }, (_, i) => {
        const b = add(rounded(1.0, 0.32, 0.08, 1.0, 0.03), M(i % 2 ? "#E87B35" : "#F09255", { roughness: 0.45 }), blockAt.x, blockAt.y + 0.2 + i * 0.4, blockAt.z);
        b.rotation.set(0, Math.PI / 4, 0);
        return b;
      });

      const LAYOUT = {
        desk: { cal: [-4.25, 1.9, 3.2, 1], goal: [4.35, 1.9, 3.6, 1], loan: [-3.6, -3.4, 6.9, 1], pay: [3.7, -3.4, 7.3, 1] },
        mob: { cal: [-2.05, 4.6, 1.5, 0.6], goal: [2.15, 4.6, 1.8, 0.6], loan: [-2.0, -0.6, 7.9, 0.66], pay: [2.1, -0.6, 8.3, 0.66] },
      } as const;
      type LayoutKey = keyof typeof LAYOUT;
      let mode: LayoutKey | null = null;
      const stacksP0 = new Map<THREE.Object3D, THREE.Vector3>();
      const layout = (m: LayoutKey) => {
        if (m === mode) return;
        mode = m;
        for (const k of Object.keys(cards) as (keyof typeof cards)[]) {
          const [a, b, y, scale] = LAYOUT[m][k];
          cards[k].position.copy(at(a, b, y));
          cards[k].userData.base = y;
          cards[k].scale.setScalar(scale);
        }
        const off = m === "mob" ? at(-0.4, -4.6, 0).sub(at(0, 0, 0)) : new THREE.Vector3();
        for (const c of [...stack, ...stack2]) {
          if (!stacksP0.has(c)) stacksP0.set(c, c.position.clone());
          c.position.copy(stacksP0.get(c)!).add(off);
        }
      };

      let yaw = 0;
      let target = 0;
      let dragX: number | null = null;
      const onPointerDown = (e: PointerEvent) => {
        dragX = e.clientX;
        canvas.style.cursor = "grabbing";
      };
      const onPointerUp = () => {
        dragX = null;
        canvas.style.cursor = "";
      };
      const onPointerMove = (e: PointerEvent) => {
        if (dragX == null) return;
        target = Math.max(-0.6, Math.min(0.6, target + (e.clientX - dragX) * 0.006));
        dragX = e.clientX;
      };
      canvas.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointermove", onPointerMove);
      disposers.push(() => {
        canvas.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("pointermove", onPointerMove);
      });

      const wide = window.matchMedia("(min-width: 1200px)");
      const size = () => {
        const w = wrap.clientWidth;
        const h = wide.matches ? wrap.clientHeight : Math.round(w * (w > 600 ? 0.62 : 1.42));
        renderer.setSize(w, h, false);
        canvas.style.height = `${h}px`;
        camera.aspect = w / h;
        const phoneish = w <= 600;
        layout(phoneish ? "mob" : "desk");
        camera.zoom = phoneish ? 1.04 : 1;
        camera.lookAt(0, phoneish ? 3.9 : 3.0, 0);
        if (wide.matches) {
          const vw = Math.min(w, h * 1.18);
          camera.aspect = vw / h;
          camera.setViewOffset(vw, h, -(w - vw) * 1.0, 0, w, h);
        } else camera.clearViewOffset();
        camera.updateProjectionMatrix();
      };
      wide.addEventListener?.("change", size);
      disposers.push(() => wide.removeEventListener?.("change", size));
      const ro = new ResizeObserver(size);
      ro.observe(wrap);
      disposers.push(() => ro.disconnect());
      camera.position.set(15.6, 11.2, 15.6);
      size();

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const setDay = (d: number) => {
        const s = days[d];
        if (!s) return;
        drawScreen(screenCanvas.getContext("2d")!, d, days);
        drawCal(calCanvas.getContext("2d")!, d);
        drawGoal(goalCanvas.getContext("2d")!, d, days);
        drawLoan(loanCanvas.getContext("2d")!, d, days);
        drawPay(payCanvas.getContext("2d")!);
        scrTex.needsUpdate = true;
        for (const c of Object.values(cards)) (c.userData.t as THREE.CanvasTexture).needsUpdate = true;
        const t = Math.pow(d / (days.length - 1), 1.6);
        hemi.intensity = 0.95 - 0.45 * t;
        sun.intensity = 1.5 - 1.1 * t;
        sun.color.copy(C("#FFF4E6")).lerp(C("#9DB4EE"), t);
        glow.intensity = t * 2.2;
        renderer.toneMappingExposure = 1.05 - 0.2 * t;
        const n = Math.round((s.save - 20000) / 600);
        stack.forEach((c, i) => (c.visible = i < Math.min(18, n)));
        stack2.forEach((c, i) => (c.visible = i < Math.max(0, Math.min(8, n - 10))));
        const nb = Math.max(1, Math.round(s.debt / 10000));
        blocks.forEach((b, i) => (b.visible = i < nb));
      };
      setDayRef.current = setDay;
      setDay(day);

      const clock = new THREE.Clock();
      const loop = () => {
        const tt = clock.getElapsedTime();
        yaw += (target - yaw) * 0.12;
        world.rotation.y = yaw;
        if (!still) for (const c of Object.values(cards)) c.position.y = c.userData.base + Math.sin(tt * 1.2 + c.userData.phase) * 0.08;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      disposers.push(() => {
        renderer.dispose();
        scene.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.geometry.dispose();
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            for (const mat of mats) mat.dispose();
          }
        });
      });
    } catch {
      onFallback();
    }

    return () => {
      cancelAnimationFrame(raf);
      for (const d of disposers) d();
    };
    // Scene is built once; `day` updates flow through setDayRef instead of a rebuild.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setDayRef.current(day);
  }, [day]);

  return (
    <div ref={wrapRef} className="scene" id="pl-scene">
      <canvas ref={canvasRef} id="pl-gl" role="img" aria-label="มือถือสามมิติที่เปิดหน้าสรุปของ FINQUETT ล้อมด้วยการ์ดปฏิทินบิล เป้าออม แผนปลดหนี้ และเงินเดือนเข้า ข้อมูลเปลี่ยนตามวันที่เลือก ลากเพื่อหมุนดูได้" />
      <span className="hint">ลากเพื่อหมุนดู</span>
    </div>
  );
}
