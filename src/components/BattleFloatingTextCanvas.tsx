import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { BattleSpeed } from '../types/game';

export type FloatingPopupKind =
  | 'normal'
  | 'crit'
  | 'heal'
  | 'weak'
  | 'combo'
  | 'skill'
  | 'parry'
  | 'stagger';

export type BattleTextDensity = 'auto' | 'full' | 'min';

export interface FloatingPopupRequest {
  text: string;
  side: 'hero' | 'enemy';
  isCrit?: boolean;
  isHeal?: boolean;
  isWeak?: boolean;
  xOffset?: number;
  yOffset?: number;
  targetUid?: string;
  kind?: FloatingPopupKind;
}

export interface BattleFloatingTextCanvasHandle {
  pushPopups: (items: FloatingPopupRequest[]) => void;
  clear: () => void;
}

interface BattleFloatingTextCanvasProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  heroRef: React.RefObject<HTMLDivElement | null>;
  enemyRefs: React.MutableRefObject<Map<string, HTMLElement>>;
  battleSpeed: BattleSpeed;
  density: BattleTextDensity;
}

interface ActivePopupParticle {
  text: string;
  x: number;
  y: number;
  vx: number;
  riseDist: number;
  color: string;
  fontSize: number;
  bornAt: number;
  durationMs: number;
  isHeavy: boolean;
}

interface ActiveCritSpark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  bornAt: number;
  durationMs: number;
  lastStepAt: number;
}

interface ActiveCritFlare {
  x: number;
  y: number;
  maxRadius: number;
  rotation: number;
  coreColor: string;
  ringColor: string;
  bornAt: number;
  durationMs: number;
}

function resolveColor(item: FloatingPopupRequest): string {
  if (item.kind === 'stagger') return '#FDE68A';
  if (item.kind === 'combo') return '#F0ABFC';
  if (item.kind === 'skill') return '#C4B5FD';
  if (item.kind === 'parry') return '#7DD3FC';
  if (item.isHeal || item.kind === 'heal') return '#6EE7B7';
  if (item.isCrit || item.kind === 'crit') return '#FCD34D';
  if (item.isWeak || item.kind === 'weak') return '#67E8F9';
  if (item.side === 'hero') return '#FB7185';
  return '#FFFFFF';
}

function isLowPriorityMicroPopup(item: FloatingPopupRequest): boolean {
  if (item.kind === 'stagger' || item.kind === 'combo' || item.kind === 'parry') return false;
  if (item.isCrit || item.kind === 'crit') return false;
  const t = item.text;
  // Secondary micro-labels that create severe visual noise & clutter during 2x/3x speed
  if (
    t.includes('✦') ||
    t.includes('DOT') ||
    t.includes('BURN') ||
    t.includes('LEECH') ||
    t.includes('THORNS') ||
    t === 'SHIELD REFRESH' ||
    t.includes('CD')
  ) {
    return true;
  }
  return false;
}

export const BattleFloatingTextCanvas = forwardRef<
  BattleFloatingTextCanvasHandle,
  BattleFloatingTextCanvasProps
>(({ stageRef, heroRef, enemyRefs, battleSpeed, density }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ActivePopupParticle[]>([]);
  const sparksRef = useRef<ActiveCritSpark[]>([]);
  const flaresRef = useRef<ActiveCritFlare[]>([]);
  const rafIdRef = useRef<number>(0);
  const runningRef = useRef<boolean>(false);
  const speedRef = useRef<BattleSpeed>(battleSpeed);
  speedRef.current = battleSpeed;
  const densityRef = useRef<BattleTextDensity>(density);
  densityRef.current = density;

  // Cached stage geometry, refreshed cleanly only when a batch pushes (never per-frame)
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 0, h: 0, dpr: 1 });

  const stopLoop = () => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = 0;
    }
    runningRef.current = false;
  };

  const startLoop = () => {
    if (runningRef.current || document.hidden) return;
    runningRef.current = true;

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      const list = particlesRef.current;
      const sparks = sparksRef.current;
      const flares = flaresRef.current;
      if (
        !canvas ||
        (list.length === 0 && sparks.length === 0 && flares.length === 0) ||
        document.hidden
      ) {
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
        runningRef.current = false;
        rafIdRef.current = 0;
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        runningRef.current = false;
        rafIdRef.current = 0;
        return;
      }

      const { w, h, dpr } = sizeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // 1. Render Critical Hit Starburst Flares (behind sparks & text)
      const aliveFlares: ActiveCritFlare[] = [];
      for (let i = 0; i < flares.length; i++) {
        const f = flares[i];
        const elapsed = now - f.bornAt;
        if (elapsed >= f.durationMs) continue;
        aliveFlares.push(f);

        const t = Math.max(0, Math.min(1, elapsed / f.durationMs));
        const easeOut = 1 - (1 - t) * (1 - t);
        const radius = f.maxRadius * (0.28 + 0.72 * easeOut);
        const alpha = t < 0.2 ? 0.95 : Math.max(0, (1 - t) / 0.8);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(Math.round(f.x), Math.round(f.y));
        ctx.rotate(f.rotation + t * 0.45);

        // Crisp 4-point starburst diamond + thin shock ring
        const rOuter = radius;
        const rInner = Math.max(2, radius * 0.22);
        ctx.beginPath();
        for (let p = 0; p < 8; p++) {
          const ang = (p * Math.PI) / 4;
          const rad = p % 2 === 0 ? rOuter : rInner;
          const sx = Math.cos(ang) * rad;
          const sy = Math.sin(ang) * rad;
          if (p === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fillStyle = f.ringColor;
        ctx.fill();

        // Bright white hot inner diamond
        ctx.beginPath();
        const rCore = rOuter * 0.52;
        const rCoreIn = rInner * 0.58;
        for (let p = 0; p < 8; p++) {
          const ang = (p * Math.PI) / 4;
          const rad = p % 2 === 0 ? rCore : rCoreIn;
          const sx = Math.cos(ang) * rad;
          const sy = Math.sin(ang) * rad;
          if (p === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fillStyle = f.coreColor;
        ctx.fill();

        // Crisp expanding spark shockwave ring
        ctx.strokeStyle = f.ringColor;
        ctx.lineWidth = Math.max(1, 2.2 * (1 - t));
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.88, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      flaresRef.current = aliveFlares;

      // 2. Render Critical Hit Spark Particles (radial streaks + pixel embers)
      const aliveSparks: ActiveCritSpark[] = [];
      for (let i = 0; i < sparks.length; i++) {
        const sp = sparks[i];
        const elapsed = now - sp.bornAt;
        if (elapsed >= sp.durationMs) continue;
        aliveSparks.push(sp);

        const dt = Math.min(0.05, Math.max(0.001, (now - sp.lastStepAt) / 1000));
        sp.lastStepAt = now;
        sp.prevX = sp.x;
        sp.prevY = sp.y;
        const drag = Math.pow(0.08, dt);
        sp.vx *= drag;
        sp.vy = sp.vy * drag + 165 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;

        const t = Math.max(0, Math.min(1, elapsed / sp.durationMs));
        const alpha = t < 0.15 ? 1 : Math.max(0, (1 - t) / 0.85);
        const curSize = Math.max(1.5, sp.size * (1 - t * 0.55));

        ctx.save();
        ctx.globalAlpha = alpha;
        // Directional velocity spark streak
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = curSize;
        ctx.lineCap = 'square';
        ctx.beginPath();
        ctx.moveTo(sp.prevX - sp.vx * 0.016, sp.prevY - sp.vy * 0.016);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();

        // Crisp white-hot pixel head
        ctx.fillStyle = t < 0.38 ? '#FFFFFF' : sp.color;
        const head = Math.max(2, curSize);
        ctx.fillRect(Math.round(sp.x - head * 0.5), Math.round(sp.y - head * 0.5), head, head);
        ctx.restore();
      }
      sparksRef.current = aliveSparks;

      // 3. Render Floating Damage & Status Numbers (on top)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0B0E14';

      const alive: ActivePopupParticle[] = [];
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const elapsed = now - p.bornAt;
        if (elapsed >= p.durationMs) continue;
        alive.push(p);

        const t = Math.max(0, Math.min(1, elapsed / p.durationMs));
        const easeOut = 1 - (1 - t) * (1 - t);
        const alpha = t < 0.14 ? t / 0.14 : t > 0.72 ? Math.max(0, (1 - t) / 0.28) : 1;
        const popScale =
          t < 0.18
            ? 0.86 + (t / 0.18) * (p.isHeavy ? 0.28 : 0.18)
            : 1 + Math.max(0, 0.14 * (1 - (t - 0.18) / 0.35));

        const px = Math.round(p.x + p.vx * easeOut);
        const py = Math.round(p.y - p.riseDist * easeOut);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(px, py);
        if (popScale !== 1) ctx.scale(popScale, popScale);
        ctx.font = `800 ${p.fontSize}px 'Raster Forge', 'Pixelated Elegance', 'Pixelify Sans', sans-serif`;
        ctx.lineWidth = p.isHeavy ? 4 : 3;
        ctx.strokeText(p.text, 0, 0);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, 0, 0);
        ctx.restore();
      }

      particlesRef.current = alive;
      if (
        (alive.length > 0 || aliveSparks.length > 0 || aliveFlares.length > 0) &&
        !document.hidden
      ) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        if (alive.length === 0 && aliveSparks.length === 0 && aliveFlares.length === 0) {
          ctx.clearRect(0, 0, w, h);
        }
        runningRef.current = false;
        rafIdRef.current = 0;
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);
  };

  useImperativeHandle(
    ref,
    () => ({
      clear: () => {
        particlesRef.current = [];
        sparksRef.current = [];
        flaresRef.current = [];
        stopLoop();
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
      },
      pushPopups: (rawItems: FloatingPopupRequest[]) => {
        if (rawItems.length === 0 || document.hidden) return;
        const stageEl = stageRef.current;
        const canvas = canvasRef.current;
        if (!stageEl || !canvas) return;

        const curSpeed = speedRef.current;
        const curDensity = densityRef.current;

        // Filter noisy secondary micro-popups under 2x/3x speed or Minimal mode
        let items = rawItems;
        if (curDensity === 'min') {
          items = items.filter((it) => !isLowPriorityMicroPopup(it));
          if (items.length === 0) return;
        } else if (curDensity === 'auto' && curSpeed >= 2) {
          const existingCount = particlesRef.current.length;
          items = items.filter((it) => {
            if (!isLowPriorityMicroPopup(it)) return true;
            // Allow status effects occasionally at 2x if screen is uncluttered; drop at 3x when busy
            if (curSpeed >= 3) return false;
            return existingCount < 6;
          });
          if (items.length === 0) return;
        }

        // Coalesce burst multi-hits per target when Auto & 3x so numbers stay super readable
        if (curDensity === 'auto' && curSpeed >= 3 && items.length > 4) {
          const kept: FloatingPopupRequest[] = [];
          const perTargetCount = new Map<string, number>();
          for (const it of items) {
            const key = it.targetUid ?? it.side;
            const seen = perTargetCount.get(key) ?? 0;
            if (seen < 2 || it.isCrit || it.kind === 'stagger' || it.kind === 'combo') {
              kept.push(it);
              perTargetCount.set(key, seen + 1);
            }
          }
          items = kept;
        }

        // Measure stage + anchors once for this batch
        const stageRect = stageEl.getBoundingClientRect();
        if (stageRect.width <= 0 || stageRect.height <= 0) return;

        const maxDpr = curSpeed >= 3 ? 1.25 : 1.75;
        const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
        const targetW = Math.round(stageRect.width * dpr);
        const targetH = Math.round(stageRect.height * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        sizeRef.current = { w: stageRect.width, h: stageRect.height, dpr };

        const heroRect = heroRef.current?.getBoundingClientRect();
        const heroX = heroRect
          ? heroRect.left - stageRect.left + heroRect.width * 0.5
          : stageRect.width * 0.2;
        const heroY = heroRect
          ? heroRect.top - stageRect.top + 8
          : stageRect.height * 0.52;
        const heroImpactY = heroRect
          ? heroRect.top - stageRect.top + heroRect.height * 0.42
          : stageRect.height * 0.64;

        const enemyAnchors = new Map<
          string,
          { x: number; y: number; impactY: number }
        >();
        const now = performance.now();
        const baseDurationMs =
          curSpeed >= 3 ? 370 : curSpeed === 2 ? 520 : 760;
        const sparkDurationMs =
          curSpeed >= 3 ? 250 : curSpeed === 2 ? 320 : 410;
        const flareDurationMs =
          curSpeed >= 3 ? 170 : curSpeed === 2 ? 220 : 280;
        const critBurstSpawnedForTarget = new Set<string>();

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          let baseX = heroX;
          let baseY = heroY;
          let impactY = heroImpactY;

          if (item.side === 'enemy') {
            let anchor = item.targetUid ? enemyAnchors.get(item.targetUid) : undefined;
            if (!anchor && item.targetUid) {
              const el = enemyRefs.current.get(item.targetUid);
              if (el) {
                const er = el.getBoundingClientRect();
                anchor = {
                  x: er.left - stageRect.left + er.width * 0.5,
                  y: er.top - stageRect.top + 10,
                  impactY: er.top - stageRect.top + er.height * 0.42,
                };
                enemyAnchors.set(item.targetUid, anchor);
              }
            }
            if (anchor) {
              baseX = anchor.x;
              baseY = anchor.y;
              impactY = anchor.impactY;
            } else {
              baseX = stageRect.width * 0.74;
              baseY = stageRect.height * 0.48;
              impactY = stageRect.height * 0.62;
            }
          }

          const isHeavy = Boolean(
            item.isCrit || item.kind === 'stagger' || item.kind === 'crit'
          );
          const fontSize =
            item.kind === 'stagger'
              ? 16
              : item.isCrit
              ? 15
              : item.kind === 'combo' || item.isWeak
              ? 13
              : 12;

          // Stack stagger offset subtly if particles already spawned nearby recently
          const jitterX = item.xOffset ?? Math.round((Math.random() - 0.5) * 20);
          const jitterY = item.yOffset ?? Math.round((Math.random() - 0.5) * 10);

          const clampedX = Math.max(36, Math.min(stageRect.width - 36, baseX + jitterX));
          const clampedY = Math.max(22, Math.min(stageRect.height - 18, baseY + jitterY));

          particlesRef.current.push({
            text: item.text,
            x: clampedX,
            y: clampedY,
            vx: Math.round((Math.random() - 0.5) * 12),
            riseDist: curSpeed >= 3 ? 28 : 34,
            color: resolveColor(item),
            fontSize,
            bornAt: now,
            durationMs: isHeavy ? Math.round(baseDurationMs * 1.15) : baseDurationMs,
            isHeavy,
          });

          // Animated Critical Hit Spark Particle Effect directly over struck target
          if (item.isCrit || item.kind === 'crit') {
            const targetKey = `${item.side}:${item.targetUid ?? 'default'}`;
            const alreadyBurst = critBurstSpawnedForTarget.has(targetKey);
            critBurstSpawnedForTarget.add(targetKey);

            const sx = Math.max(24, Math.min(stageRect.width - 24, baseX + (Math.random() - 0.5) * 10));
            const sy = Math.max(24, Math.min(stageRect.height - 20, impactY + (Math.random() - 0.5) * 8));
            const isHeroTarget = item.side === 'hero';
            const palette = isHeroTarget
              ? ['#FFFFFF', '#FDE047', '#FB7185', '#F97316']
              : ['#FFFFFF', '#FEF08A', '#FACC15', '#FB923C'];

            if (!alreadyBurst) {
              flaresRef.current.push({
                x: sx,
                y: sy,
                maxRadius: curSpeed >= 3 ? 20 : 25,
                rotation: Math.random() * Math.PI * 0.5,
                coreColor: '#FFFFFF',
                ringColor: isHeroTarget ? '#FB7185' : '#FACC15',
                bornAt: now,
                durationMs: flareDurationMs,
              });
            }

            const sparkCount = alreadyBurst ? 3 : curSpeed >= 3 ? 8 : 12;
            const speedMult = curSpeed >= 3 ? 1.32 : curSpeed === 2 ? 1.15 : 1;
            for (let s = 0; s < sparkCount; s++) {
              const angle =
                (s / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.48;
              const speed = (95 + Math.random() * 145) * speedMult;
              sparksRef.current.push({
                x: sx,
                y: sy,
                prevX: sx,
                prevY: sy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 22,
                size: 2 + Math.random() * 2.2,
                color: palette[s % palette.length],
                bornAt: now,
                durationMs: Math.round(sparkDurationMs * (0.78 + Math.random() * 0.42)),
                lastStepAt: now,
              });
            }
          }
        }

        const cap = curDensity === 'min' ? 10 : curSpeed >= 3 ? 12 : curSpeed === 2 ? 16 : 22;
        if (particlesRef.current.length > cap) {
          particlesRef.current = particlesRef.current.slice(-cap);
        }
        const sparkCap = curSpeed >= 3 ? 44 : 72;
        if (sparksRef.current.length > sparkCap) {
          sparksRef.current = sparksRef.current.slice(-sparkCap);
        }
        const flareCap = curSpeed >= 3 ? 5 : 8;
        if (flaresRef.current.length > flareCap) {
          flaresRef.current = flaresRef.current.slice(-flareCap);
        }

        startLoop();
      },
    }),
    [enemyRefs, heroRef, stageRef]
  );

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        stopLoop();
      } else if (
        particlesRef.current.length > 0 ||
        sparksRef.current.length > 0 ||
        flaresRef.current.length > 0
      ) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      stopLoop();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-30"
    />
  );
});

BattleFloatingTextCanvas.displayName = 'BattleFloatingTextCanvas';
