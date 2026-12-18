import React, { useEffect, useRef } from 'react';
import { HeroClassId, HeroGender } from '../types/game';
import { StoryBeatDef, StoryCutsceneFx, StoryVignetteId } from '../data/storyData';
import { LanternTone } from './GameArt';

interface CutsceneCanvasProps {
  beat: StoryBeatDef;
  heroClass: HeroClassId;
  heroGender?: HeroGender;
  shotIndex: number;
  paused: boolean;
  activeFx?: StoryCutsceneFx;
}

// Low-resolution crisp pixel-art canvas scaled cleanly via CSS pixelated rendering
const PW = 320;
const PH = 180;

function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPixelHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  heroClass: HeroClassId,
  heroGender: HeroGender = 'boy'
) {
  const bob = Math.floor(t * 2) % 2 === 0 ? 0 : -1;
  const trim = heroClass === 'mage' ? '#60A5FA' : '#B9D86A';
  // Shadow
  pxRect(ctx, x - 5, y + 1, 10, 2, 'rgba(0,0,0,0.45)');
  if (heroGender === 'girl') {
    // Flowing Girl Hair Behind Cloak
    pxRect(ctx, x - 5, y - 20 + bob, 10, 12, '#334155');
  }
  // Gear-agnostic Valenport Vanguard Cloak
  pxRect(ctx, x - 5, y - 14 + bob, 10, 14, '#1F2937');
  pxRect(ctx, x - 4, y - 14 + bob, 8, 2, trim);
  // Hood & Face
  pxRect(ctx, x - 4, y - 22 + bob, 8, 8, '#111827');
  pxRect(ctx, x - 2, y - 20 + bob, 5, 5, '#E2B49A');
  pxRect(ctx, x + 1, y - 19 + bob, 1, 1, '#F8FAFC');
}

function drawPixelVesper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  tone: LanternTone
) {
  const bob = Math.floor(t * 2 + 1) % 2 === 0 ? 0 : -1;
  const flame =
    tone === 'violet' ? '#C084FC' : tone === 'cyan' ? '#38BDF8' : '#FBBF24';
  pxRect(ctx, x - 5, y + 1, 10, 2, 'rgba(0,0,0,0.45)');
  pxRect(ctx, x - 4, y - 13 + bob, 8, 13, '#1E1B4B');
  pxRect(ctx, x - 3, y - 20 + bob, 6, 7, '#E7C1AE');
  pxRect(ctx, x - 4, y - 22 + bob, 8, 3, '#312E81');
  // Storm Lantern held out
  pxRect(ctx, x + 4, y - 13 + bob, 4, 6, '#0F172A');
  pxRect(ctx, x + 5, y - 12 + bob, 2, 4, flame);
  // Pixel glow halo
  ctx.fillStyle =
    tone === 'violet'
      ? 'rgba(192,132,252,0.18)'
      : tone === 'cyan'
      ? 'rgba(56,189,248,0.18)'
      : 'rgba(251,191,36,0.18)';
  ctx.fillRect(Math.round(x), Math.round(y - 17 + bob), 12, 12);
}

function drawPixelAlly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  coat: string,
  trim: string,
  hair: string
) {
  pxRect(ctx, x - 5, y + 1, 10, 2, 'rgba(0,0,0,0.45)');
  pxRect(ctx, x - 4, y - 13, 8, 13, coat);
  pxRect(ctx, x - 3, y - 13, 6, 2, trim);
  pxRect(ctx, x - 3, y - 20, 6, 7, '#D6A68D');
  pxRect(ctx, x - 4, y - 22, 8, 3, hair);
}

function drawPixelEnemy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  armor: string,
  accent: string,
  tall = false
) {
  const h = tall ? 22 : 16;
  pxRect(ctx, x - 7, y + 1, 14, 2, 'rgba(0,0,0,0.5)');
  pxRect(ctx, x - 6, y - h, 12, h, armor);
  pxRect(ctx, x - 5, y - h - 7, 10, 7, '#1F2937');
  pxRect(ctx, x - 6, y - h - 10, 2, 4, accent);
  pxRect(ctx, x + 4, y - h - 10, 2, 4, accent);
  pxRect(ctx, x - 3, y - h - 4, 2, 1, accent);
  pxRect(ctx, x + 1, y - h - 4, 2, 1, accent);
}

export const CutsceneCanvas: React.FC<CutsceneCanvasProps> = ({
  beat,
  heroClass,
  heroGender = 'boy',
  shotIndex,
  paused,
  activeFx,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxStartRef = useRef<number>(0);

  useEffect(() => {
    if (activeFx) {
      fxStartRef.current = performance.now();
    }
  }, [activeFx, shotIndex, beat.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let elapsed = 0;
    let lastTs = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!paused) elapsed += dt;

      ctx.imageSmoothingEnabled = false;
      const t = elapsed;
      const v: StoryVignetteId = beat.vignette;

      // Pixel camera shake if shake fx triggered recently
      const fxAge = (now - fxStartRef.current) / 1000;
      let shakeX = 0;
      let shakeY = 0;
      if (activeFx === 'shake' && fxAge < 0.45) {
        const mag = Math.ceil((1 - fxAge / 0.45) * 4);
        shakeX = Math.floor(Math.sin(now * 0.09) * mag);
        shakeY = Math.floor(Math.cos(now * 0.11) * mag);
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // Sky & Atmosphere by Vignette
      const isDawn = v === 'storm_wall';
      const isCave = v === 'smugglers_cove' || v === 'reef_vaults' || v === 'cathedral';
      const isCrimson = v === 'cinder_harbor' || v === 'redhand_keep';

      pxRect(
        ctx,
        0,
        0,
        PW,
        PH,
        isDawn
          ? '#1E293B'
          : isCrimson
          ? '#1B0B0E'
          : isCave
          ? '#0B101D'
          : '#09101E'
      );

      // Pixel Sky Gradient Bands
      if (isDawn) {
        pxRect(ctx, 0, 0, PW, 45, '#1E3A5F');
        pxRect(ctx, 0, 45, PW, 35, '#334155');
        pxRect(ctx, 0, 80, PW, 25, '#9A5B25');
        pxRect(ctx, 0, 105, PW, 20, '#D97706');
      } else if (isCrimson) {
        pxRect(ctx, 0, 0, PW, 60, '#18090D');
        pxRect(ctx, 0, 60, PW, 45, '#2E1114');
      } else {
        pxRect(ctx, 0, 0, PW, 55, '#070C17');
        pxRect(ctx, 0, 55, PW, 50, '#0F182B');
      }

      // Dynamic Lantern Tone (supports 8-frame violet flicker in Reef Vaults)
      let effectiveTone = beat.lanternTone;
      if (
        v === 'reef_vaults' &&
        activeFx === 'lantern_flicker' &&
        fxAge < 0.75 &&
        Math.floor(fxAge * 16) % 2 === 0
      ) {
        effectiveTone = 'violet';
      }

      // ==================== SCENE BACKDROPS ====================
      if (v === 'astralis_genesis') {
        // Storybook High-Fantasy Animated Genesis Sequence (5 distinct shots via shotIndex)
        if (shotIndex === 0) {
          // Shot 0: Unknown Maker weaving Astralis (Light above, Dark in Upside Down)
          pxRect(ctx, 0, 0, PW, PH, '#040714');
          pxRect(ctx, 0, 26, PW, PH - 52, '#070E24');
          // Twinkling cosmos stars
          for (let s = 0; s < 36; s++) {
            const sx = (s * 43 + 11) % PW;
            const sy = (s * 29 + 7) % PH;
            const twinkle = Math.sin(t * 3 + s) > 0.25;
            pxRect(ctx, sx, sy, twinkle ? 2 : 1, twinkle ? 2 : 1, s % 3 === 0 ? '#FEF08A' : '#CBD5E1');
          }
          // Unseen cosmic maker beams descending from above
          const shimmer = Math.round(Math.sin(t * 2.4) * 2);
          pxRect(ctx, 146, 0, 28, 34, 'rgba(253,224,71,0.14)');
          pxRect(ctx, 154, 0, 12, 42, 'rgba(254,240,138,0.28)');
          pxRect(ctx, 159, 0, 2, 46 + shimmer, '#FEF9C3');
          // Outer celestial halo rings
          const cx = 160;
          const cy = 96;
          const r = 46;
          for (let dy = -r; dy <= r; dy++) {
            const halfW = Math.floor(Math.sqrt(r * r - dy * dy));
            if (dy < 0) {
              // Top Hemisphere: Radiant Light Realm
              const isBand = (dy + Math.floor(t * 6)) % 9 === 0;
              pxRect(ctx, cx - halfW, cy + dy, halfW * 2, 1, dy < -28 ? '#7DD3FC' : isBand ? '#34D399' : '#0EA5E9');
            } else if (dy <= 2) {
              // Golden Equator Seam
              pxRect(ctx, cx - halfW - 3, cy + dy, halfW * 2 + 6, 1, '#FBBF24');
            } else {
              // Bottom Hemisphere: Mirrored Upside-Down Dark Realm
              const isCrystal = (dy - Math.floor(t * 5)) % 10 === 0;
              pxRect(ctx, cx - halfW, cy + dy, halfW * 2, 1, dy > 30 ? '#1E1B4B' : isCrystal ? '#7E22CE' : '#31104F');
            }
          }
          // Topside Light Citadel & Clouds + Underside Inverted Spires
          pxRect(ctx, 142, 72, 36, 12, '#34D399');
          pxRect(ctx, 154, 60, 12, 14, '#FEF08A');
          pxRect(ctx, 158, 55, 4, 5, '#FFFFFF');
          pxRect(ctx, 126 + shimmer, 64, 14, 4, '#E0F2FE');
          pxRect(ctx, 182 - shimmer, 68, 12, 4, '#E0F2FE');
          // Inverted Upside-Down Spires
          pxRect(ctx, 144, 108, 32, 10, '#4C1D95');
          pxRect(ctx, 155, 118, 10, 14, '#A855F7');
          pxRect(ctx, 158, 132, 4, 6, '#E879F9');
        } else if (shotIndex === 1) {
          // Shot 1: Light divides (Water, Earth, Air, Fire) & Dark divides (Blight, Decay, Void, Ash)
          pxRect(ctx, 0, 0, PW, 90, '#0C1E3E');
          pxRect(ctx, 0, 38, PW, 52, '#164E63');
          pxRect(ctx, 0, 90, PW, 90, '#120824');
          pxRect(ctx, 0, 90, PW, 42, '#240B3B');
          // Horizon Golden Seam
          pxRect(ctx, 0, 89, PW, 2, '#FBBF24');
          // Sunlit continent silhouette above & mirrored obsidian spires below
          pxRect(ctx, 84, 72, 152, 17, '#10B981');
          pxRect(ctx, 128, 60, 64, 12, '#059669');
          pxRect(ctx, 152, 48, 16, 12, '#FDE047');
          pxRect(ctx, 84, 91, 152, 17, '#3B0764');
          pxRect(ctx, 128, 108, 64, 12, '#581C87');
          pxRect(ctx, 152, 120, 16, 12, '#C084FC');

          const lightColors = ['#38BDF8', '#34D399', '#E0F2FE', '#FB7185'];
          const lightCores = ['#E0F2FE', '#FEF08A', '#FFFFFF', '#FDE047'];
          const darkColors = ['#22C55E', '#D97706', '#A855F7', '#F97316'];
          const darkCores = ['#BBF7D0', '#FDE68A', '#F3E8FF', '#FED7AA'];
          for (let i = 0; i < 4; i++) {
            const xBase = 52 + i * 72;
            const bobY = Math.round(Math.sin(t * 2.5 + i * 1.3) * 5);
            // Light orb above
            const ly = 36 + bobY;
            pxRect(ctx, xBase - 8, ly - 8, 16, 16, lightColors[i]);
            pxRect(ctx, xBase - 4, ly - 4, 8, 8, lightCores[i]);
            // Elemental sparkle trail to seam
            pxRect(ctx, xBase, ly + 10, 2, 34 - bobY, 'rgba(255,255,255,0.22)');
            // Dark orb below (Upside Down)
            const dy = 140 - bobY;
            pxRect(ctx, xBase - 8, dy - 8, 16, 16, darkColors[i]);
            pxRect(ctx, xBase - 4, dy - 4, 8, 8, darkCores[i]);
            pxRect(ctx, xBase, 92, 2, dy - 102, 'rgba(216,180,254,0.2)');
          }
        } else if (shotIndex === 2) {
          // Shot 2: Thriving Light Kingdoms & Forgotten Chaos Myths in the Upper Stars
          pxRect(ctx, 0, 0, PW, 50, '#09152E');
          pxRect(ctx, 0, 50, PW, 54, '#1D4ED8');
          pxRect(ctx, 0, 84, PW, 26, '#F59E0B');
          pxRect(ctx, 0, 110, PW, 70, '#0284C7');
          // Shimmering waves
          for (let w = 0; w < 10; w++) {
            const wx = ((w * 38 + Math.floor(t * 14)) % (PW + 24)) - 12;
            pxRect(ctx, wx, 124 + (w % 3) * 14, 18, 2, '#BAE6FD');
          }
          // Sunlit Marble Harbor Kingdom
          pxRect(ctx, 16, 62, 74, 48, '#E2E8F0');
          pxRect(ctx, 28, 36, 22, 26, '#F8FAFC');
          pxRect(ctx, 32, 24, 14, 12, '#FBBF24');
          pxRect(ctx, 108, 78, 88, 32, '#CBD5E1');
          pxRect(ctx, 140, 56, 24, 22, '#F8FAFC');
          pxRect(ctx, 146, 44, 12, 12, '#38BDF8');
          // Merchant ship gliding peacefully
          const shipX = 214 + Math.round(Math.sin(t * 1.1) * 8);
          pxRect(ctx, shipX, 112, 34, 9, '#78350F');
          pxRect(ctx, shipX + 14, 92, 2, 20, '#451A03');
          pxRect(ctx, shipX + 16, 94, 12, 14, '#FEF9C3');
          // Faint distant Chaos Crown Constellations (Myths no one believed)
          const mythAlpha = 0.25 + 0.25 * Math.sin(t * 1.7);
          ctx.fillStyle = `rgba(192,132,252,${mythAlpha.toFixed(2)})`;
          for (let c = 0; c < 3; c++) {
            const mx = 74 + c * 82;
            ctx.fillRect(mx - 6, 16, 12, 2);
            ctx.fillRect(mx - 4, 12, 2, 4);
            ctx.fillRect(mx, 10, 2, 6);
            ctx.fillRect(mx + 4, 12, 2, 4);
          }
        } else if (shotIndex === 3) {
          // Shot 3: The Umbral Maelstrom Tears Open the Sea; Great Demon King & Generals Surge Forth
          pxRect(ctx, 0, 0, PW, 74, '#070B19');
          pxRect(ctx, 0, 74, PW, 36, '#1B1136');
          pxRect(ctx, 0, 110, PW, 70, '#071630');
          // Spiraling Umbral Maelstrom Vortex in the central sea
          const mx = 194;
          const my = 122;
          const pulse = Math.round(Math.sin(t * 5) * 4);
          pxRect(ctx, mx - 68 - pulse, my - 10, 136 + pulse * 2, 24, '#3B0764');
          pxRect(ctx, mx - 50 + pulse, my - 6, 100 - pulse * 2, 16, '#7E22CE');
          pxRect(ctx, mx - 32, my - 3, 64, 10, '#C084FC');
          pxRect(ctx, mx - 14, my - 1, 28, 5, '#F5D0FE');
          // Vertical beam from Maelstrom into stormy clouds
          pxRect(ctx, mx - 10, 0, 20, 118, 'rgba(168,85,247,0.22)');
          pxRect(ctx, mx - 3, 0, 6, 118, 'rgba(240,171,252,0.45)');
          // Great Demon King & Dread Generals rising from the portal
          const floatY = Math.round(Math.sin(t * 2.6) * 2);
          // Great Demon King (tall horned silhouette)
          pxRect(ctx, mx - 12, 62 + floatY, 24, 34, '#0F0920');
          pxRect(ctx, mx - 9, 48 + floatY, 18, 14, '#1E1B4B');
          pxRect(ctx, mx - 12, 40 + floatY, 4, 10, '#E879F9');
          pxRect(ctx, mx + 8, 40 + floatY, 4, 10, '#E879F9');
          pxRect(ctx, mx - 5, 53 + floatY, 3, 2, '#F43F5E');
          pxRect(ctx, mx + 2, 53 + floatY, 3, 2, '#F43F5E');
          // Demon Generals flanking (Frost & Ember)
          drawPixelEnemy(ctx, mx - 46, 112, '#0C4A6E', '#38BDF8', false);
          drawPixelEnemy(ctx, mx + 46, 112, '#450A0A', '#F97316', false);
          // Dark war galleys approaching shore on left
          pxRect(ctx, 42, 116, 42, 10, '#1E1B4B');
          pxRect(ctx, 60, 92, 2, 24, '#0F172A');
          pxRect(ctx, 62, 95, 14, 15, '#581C87');
        } else {
          // Shot 4: Valenport Harbor Lighthouse & Hero Called to Defend Astralis
          pxRect(ctx, 0, 0, PW, 46, '#1E293B');
          pxRect(ctx, 0, 46, PW, 34, '#334155');
          pxRect(ctx, 0, 80, PW, 28, '#B45309');
          pxRect(ctx, 0, 108, PW, 72, '#0B2447');
          // Lighthouse Beacon & Beam
          pxRect(ctx, 20, 34, 24, 80, '#F1F5F9');
          pxRect(ctx, 23, 20, 18, 14, '#1E293B');
          pxRect(ctx, 26, 23, 12, 8, '#FDE047');
          // Sweeping golden lighthouse ray
          const beamY = 24 + Math.round(Math.sin(t * 1.4) * 8);
          ctx.fillStyle = 'rgba(254,240,138,0.16)';
          ctx.beginPath();
          ctx.moveTo(44, 26);
          ctx.lineTo(PW, beamY - 14);
          ctx.lineTo(PW, beamY + 28);
          ctx.closePath();
          ctx.fill();
          // Distant diminishing storm over sea
          pxRect(ctx, 246, 86, 52, 8, '#581C87');
          pxRect(ctx, 258, 88, 28, 4, '#C084FC');
          // Marble Valenport Seawall & Hero standing watch beside Vesper
          pxRect(ctx, 0, 114, 178, 66, '#334155');
          pxRect(ctx, 0, 110, 178, 5, '#FBBF24');
          drawPixelVesper(ctx, 84, 110, t, effectiveTone);
          drawPixelHero(ctx, 118, 110, t, heroClass, heroGender);
          // Rising golden embers of hope
          for (let e = 0; e < 14; e++) {
            const ex = 64 + ((e * 19 + Math.floor(t * 14)) % 140);
            const ey = 114 - ((Math.floor(t * 28) + e * 11) % 72);
            pxRect(ctx, ex, ey, 2, 2, e % 2 === 0 ? '#FEF08A' : '#38BDF8');
          }
        }
      } else if (v === 'blight_gate' || v === 'courtyard') {
        // Distant firelit Valenport skyline & crenellated bell towers
        pxRect(ctx, 0, 84, PW, 28, '#2B1418');
        pxRect(ctx, 0, 96, PW, 16, '#451A14');
        // Left & Right bastion towers with crenellations and glowing windows
        pxRect(ctx, 18, 42, 38, 70, '#12192A');
        pxRect(ctx, 16, 38, 10, 5, '#1E293B');
        pxRect(ctx, 32, 38, 10, 5, '#1E293B');
        pxRect(ctx, 48, 38, 10, 5, '#1E293B');
        pxRect(ctx, 30, 58, 6, 10, '#F59E0B');

        pxRect(ctx, 244, 34, 42, 78, '#12192A');
        pxRect(ctx, 242, 30, 10, 5, '#1E293B');
        pxRect(ctx, 260, 30, 10, 5, '#1E293B');
        pxRect(ctx, 278, 30, 10, 5, '#1E293B');
        pxRect(ctx, 260, 50, 7, 11, '#EA580C');

        // Central Cathedral / Keep spire
        pxRect(ctx, 134, 18, 46, 94, '#182236');
        pxRect(ctx, 148, 6, 18, 12, '#1E293B');
        pxRect(ctx, 155, 2, 4, 5, '#FBBF24');
        pxRect(ctx, 144, 30, 10, 14, '#F59E0B');
        pxRect(ctx, 160, 30, 10, 14, '#D97706');

        // Rising city fire embers
        for (let f = 0; f < 14; f++) {
          const fx = 28 + ((f * 27 + Math.floor(t * 14)) % 270);
          const fy = 104 - ((Math.floor(t * 24) + f * 11) % 66);
          pxRect(ctx, fx, fy, 1, 1, f % 2 === 0 ? '#FDBA74' : '#F97316');
        }

        // Stone bridge parapet, pillars & wet cobblestones
        pxRect(ctx, 0, 112, PW, 68, '#1B2538');
        pxRect(ctx, 0, 106, PW, 6, '#334155');
        for (let p = 0; p < PW; p += 32) {
          pxRect(ctx, p, 102, 8, 11, '#475569');
          pxRect(ctx, p + 1, 101, 6, 2, '#64748B');
        }
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 14; col++) {
            pxRect(
              ctx,
              col * 24 + (row % 2) * 10,
              120 + row * 12,
              16,
              2,
              'rgba(100,116,139,0.22)'
            );
          }
        }

        // Iron cistern grate oozing Blight slime
        const pulse = Math.floor(t * 4) % 2;
        pxRect(ctx, 194, 124, 48, 12, '#042F2E');
        pxRect(ctx, 192, 122, 52, 2, '#475569');
        for (let g = 198; g < 240; g += 7) {
          pxRect(ctx, g, 124, 2, 12, '#334155');
        }
        pxRect(ctx, 196 + pulse * 3, 127, 14, 4, '#22C55E');
        pxRect(ctx, 218 - pulse * 2, 126, 12, 4, '#4ADE80');

        if (v === 'courtyard') {
          drawPixelAlly(ctx, 105, 132, '#57534E', '#F59E0B', '#78350F');
          drawPixelAlly(ctx, 84, 132, '#E0F2FE', '#38BDF8', '#475569');
        } else {
          drawPixelAlly(ctx, 110, 132, '#1E3A5F', '#FBBF24', '#CBD5E1');
        }
        drawPixelVesper(ctx, 64, 134, t, effectiveTone);
        drawPixelHero(ctx, 132, 134, t, heroClass, heroGender);

        // Pixel Rain
        for (let i = 0; i < 36; i++) {
          const rx = (i * 23 + Math.floor(t * 95)) % PW;
          const ry = (i * 19 + Math.floor(t * 145)) % 140;
          pxRect(ctx, rx, ry, 1, 5, 'rgba(148,163,184,0.45)');
        }
      } else if (v === 'corsair_docks' || v === 'reef_vaults') {
        // Flooded Vaults / Market Colonnade
        pxRect(ctx, 0, 96, PW, 84, '#0B1324');
        // Stone Arches
        for (let a = 0; a < 4; a++) {
          pxRect(ctx, a * 88 + 12, 24, 14, 110, '#1E293B');
          pxRect(ctx, a * 88 + 26, 24, 62, 10, '#1E293B');
        }
        if (v === 'reef_vaults') {
          // Untouched gold piles + chart table
          pxRect(ctx, 210, 62, 46, 38, '#020617');
          pxRect(ctx, 218, 86, 12, 10, '#FBBF24');
          pxRect(ctx, 234, 88, 14, 8, '#FDE047');
          // Map table
          pxRect(ctx, 168, 112, 40, 14, '#78350F');
          pxRect(ctx, 174, 110, 26, 4, '#BAE6FD');
          drawPixelEnemy(ctx, 224, 130, '#3F3F46', '#E879F9', false); // Malakor
        } else {
          drawPixelAlly(ctx, 148, 132, '#292524', '#0EA5E9', '#451A03'); // Rowan
          drawPixelAlly(ctx, 218, 132, '#4C1D95', '#FBBF24', '#3F3F46'); // Orlov
        }
        drawPixelVesper(ctx, 74, 134, t, effectiveTone);
        drawPixelHero(ctx, 104, 134, t, heroClass, heroGender);
      } else if (v === 'outskirts' || v === 'lighthouse') {
        // Sea & Harbor Chain Towers
        pxRect(ctx, 0, 106, PW, 74, '#040B1A');
        for (let w = 0; w < 14; w++) {
          const wx = (w * 28 + Math.floor(t * 24)) % PW;
          pxRect(ctx, wx, 114 + (w % 3) * 12, 12, 1, '#38BDF8');
        }
        // Left seawall & chain winch
        pxRect(ctx, 0, 88, 112, 92, '#1E293B');
        pxRect(ctx, 0, 88, 112, 3, '#64748B');
        // Right chain tower
        pxRect(ctx, 265, 58, 36, 122, '#1E293B');
        // Harbor chain
        for (let c = 110; c < 265; c += 8) {
          const sag = Math.floor(Math.sin(((c - 110) / 155) * Math.PI) * 8);
          pxRect(ctx, c, 98 + sag, 6, 3, '#94A3B8');
        }
        if (v === 'lighthouse') {
          // Black dreadnought with cyan prow
          const shipX = 165 + Math.floor(Math.sin(t * 2) * 3);
          pxRect(ctx, shipX, 82, 86, 32, '#0F172A');
          pxRect(ctx, shipX - 10, 96, 14, 12, '#22D3EE');
          pxRect(ctx, shipX + 34, 46, 5, 36, '#1E293B');
          drawPixelEnemy(ctx, shipX + 14, 82, '#0F172A', '#22D3EE', true);
          drawPixelAlly(ctx, 94, 88, '#1E3A5F', '#FBBF24', '#CBD5E1');
        }
        drawPixelVesper(ctx, 48, 88, t, effectiveTone);
        drawPixelHero(ctx, 72, 88, t, heroClass, heroGender);
      } else if (v === 'mistwatch' || v === 'smugglers_cove' || v === 'coral_shrine') {
        pxRect(ctx, 0, 108, PW, 72, '#071526');
        if (v === 'smugglers_cove') {
          pxRect(ctx, 0, 0, PW, 36, '#1C1917');
          pxRect(ctx, 22, 114, 18, 16, '#78350F');
          pxRect(ctx, 44, 118, 16, 12, '#92400E');
        }
        pxRect(ctx, 0, 122, 220, 58, '#1E293B');
        drawPixelVesper(ctx, 64, 122, t, effectiveTone);
        drawPixelHero(ctx, 92, 122, t, heroClass, heroGender);
        drawPixelAlly(ctx, 124, 122, '#292524', '#0EA5E9', '#451A03');
        drawPixelAlly(ctx, 150, 122, '#E0F2FE', '#38BDF8', '#475569');
      } else if (v === 'cathedral' || v === 'frost_spire') {
        // Ice arches / Glacial Peak + hairline violet cracks
        pxRect(ctx, 0, 118, PW, 62, '#0F1E33');
        pxRect(ctx, 28, 16, 26, 102, '#1E3A5F');
        pxRect(ctx, 250, 12, 34, 106, '#1E3A5F');
        pxRect(ctx, 145, 22, 30, 62, '#38BDF8');
        if (v === 'frost_spire') {
          // Hairline violet fracture on rear pillar
          pxRect(ctx, 262, 26, 1, 22, '#A855F7');
          pxRect(ctx, 263, 44, 1, 18, '#E879F9');
          drawPixelEnemy(ctx, 212, 122, '#1E293B', '#38BDF8', true);
        } else {
          // Frozen choir silhouettes
          pxRect(ctx, 198, 96, 8, 22, '#7DD3FC');
          pxRect(ctx, 222, 98, 8, 20, '#BAE6FD');
          drawPixelAlly(ctx, 142, 122, '#E0F2FE', '#38BDF8', '#475569');
        }
        drawPixelVesper(ctx, 74, 122, t, effectiveTone);
        drawPixelHero(ctx, 106, 122, t, heroClass, heroGender);
        // Falling pixel snow
        for (let s = 0; s < 24; s++) {
          const sx = (s * 31 + Math.floor(t * 28)) % PW;
          const sy = (s * 21 + Math.floor(t * 42)) % 140;
          pxRect(ctx, sx, sy, 2, 2, '#E0F2FE');
        }
      } else if (v === 'redhand_keep' || v === 'cinder_harbor') {
        pxRect(ctx, 0, 120, PW, 60, '#1C1917');
        // Iron furnace wall on right
        pxRect(ctx, 188, 54, 112, 74, '#27272A');
        pxRect(ctx, 196, 68, 22, 46, '#F97316');
        pxRect(ctx, 232, 68, 22, 46, '#EA580C');
        if (v === 'cinder_harbor') {
          drawPixelEnemy(ctx, 196, 54, '#450A0A', '#F97316', false);
        } else {
          drawPixelAlly(ctx, 206, 122, '#3F3F46', '#DC2626', '#27272A');
        }
        drawPixelVesper(ctx, 72, 122, t, effectiveTone);
        drawPixelHero(ctx, 104, 122, t, heroClass, heroGender);
        drawPixelAlly(ctx, 134, 122, '#57534E', '#F59E0B', '#78350F');
        // Rising embers
        for (let e = 0; e < 22; e++) {
          const ex = 150 + ((e * 17 + Math.floor(t * 24)) % 160);
          const ey = 130 - ((Math.floor(t * 48) + e * 14) % 120);
          pxRect(ctx, ex, ey, 2, 2, e % 2 === 0 ? '#FDE047' : '#F97316');
        }
      } else if (v === 'drowned_crown' || v === 'abyss_rift') {
        pxRect(ctx, 0, 112, PW, 68, '#030612');
        // Distant Umbral Maelstrom vortex in NE horizon
        const spin = Math.floor(t * 4) % 2;
        pxRect(ctx, 256, 36, 32, 12, '#581C87');
        pxRect(ctx, 262 + spin * 2, 39, 18, 6, '#E879F9');
        // Ruined lighthouse / seawall
        pxRect(ctx, 0, 104, 148, 76, '#1E293B');
        if (v === 'drowned_crown') {
          const hover = Math.round(Math.sin(t * 2.5) * 2);
          drawPixelEnemy(ctx, 212, 116 + hover, '#1E1B4B', '#C084FC', true);
        } else {
          // Malakor's Torn Violet Rift
          const rW = Math.min(8, 2 + Math.floor(Math.abs(Math.sin(t * 3)) * 6));
          pxRect(ctx, 226 - rW / 2, 40, rW, 74, '#E879F9');
          pxRect(ctx, 225, 44, 2, 66, '#FDF4FF');
          drawPixelEnemy(ctx, 198, 108, '#3F3F46', '#E879F9', false);
        }
        drawPixelVesper(ctx, 56, 104, t, effectiveTone);
        drawPixelHero(ctx, 88, 104, t, heroClass, heroGender);
      } else if (v === 'terra_landing' || v === 'canyon_gorge') {
        // Ochre cliffs, sandstone piers, and gorge bridge
        pxRect(ctx, 0, 0, PW, 75, '#1C110B');
        pxRect(ctx, 0, 75, PW, 42, '#431D0F');
        // Sandstone mesas
        pxRect(ctx, 8, 34, 62, 86, '#7C2D12');
        pxRect(ctx, 16, 26, 42, 10, '#9A3412');
        pxRect(ctx, 232, 22, 84, 98, '#7C2D12');
        pxRect(ctx, 246, 14, 54, 12, '#B45309');
        if (v === 'canyon_gorge') {
          // Chasm & narrow stone span
          pxRect(ctx, 0, 114, PW, 66, '#09060C');
          pxRect(ctx, 0, 102, PW, 12, '#57534E');
          pxRect(ctx, 0, 100, PW, 3, '#D97706');
          drawPixelEnemy(ctx, 212, 102, '#292524', '#D97706', true);
          drawPixelAlly(ctx, 122, 102, '#292524', '#0EA5E9', '#451A03');
        } else {
          // Red dust harbor pier
          pxRect(ctx, 0, 116, PW, 64, '#0C1628');
          pxRect(ctx, 0, 104, 198, 22, '#78350F');
          drawPixelAlly(ctx, 126, 104, '#57534E', '#F59E0B', '#78350F');
        }
        drawPixelVesper(ctx, 56, 104, t, effectiveTone);
        drawPixelHero(ctx, 86, 104, t, heroClass, heroGender);
      } else if (v === 'iron_bastion') {
        // Three stepped granite rings & emerald-gold palace dome
        pxRect(ctx, 0, 0, PW, 85, '#0D1518');
        pxRect(ctx, 120, 18, 80, 90, '#1E293B');
        pxRect(ctx, 142, 6, 36, 14, '#065F46');
        pxRect(ctx, 152, 2, 16, 5, '#FBBF24');
        // Stepped wall parapets
        pxRect(ctx, 20, 62, 280, 48, '#334155');
        pxRect(ctx, 0, 110, PW, 70, '#1E293B');
        pxRect(ctx, 0, 106, PW, 4, '#10B981');
        drawPixelEnemy(ctx, 216, 110, '#064E3B', '#FBBF24', true);
        drawPixelVesper(ctx, 56, 110, t, effectiveTone);
        drawPixelHero(ctx, 86, 110, t, heroClass, heroGender);
        drawPixelAlly(ctx, 118, 110, '#57534E', '#F59E0B', '#78350F');
      } else if (v === 'sunforge_foundry') {
        // Molten crucibles, basalt pillars, glowing forge pipes
        pxRect(ctx, 0, 0, PW, 85, '#1A0B0B');
        pxRect(ctx, 18, 16, 28, 104, '#1F2937');
        pxRect(ctx, 260, 10, 34, 110, '#1F2937');
        pxRect(ctx, 198, 42, 54, 72, '#27272A');
        pxRect(ctx, 210, 56, 30, 54, '#EA580C');
        pxRect(ctx, 218, 66, 14, 42, '#FACC15');
        pxRect(ctx, 0, 114, PW, 66, '#1C1917');
        drawPixelEnemy(ctx, 212, 114, '#450A0A', '#FACC15', true);
        drawPixelVesper(ctx, 64, 114, t, effectiveTone);
        drawPixelHero(ctx, 96, 114, t, heroClass, heroGender);
        drawPixelAlly(ctx, 128, 114, '#57534E', '#F59E0B', '#78350F');
        for (let e = 0; e < 24; e++) {
          const ex = 140 + ((e * 19 + Math.floor(t * 28)) % 170);
          const ey = 128 - ((Math.floor(t * 50) + e * 12) % 116);
          pxRect(ctx, ex, ey, 2, 2, e % 2 === 0 ? '#FEF08A' : '#FB923C');
        }
      } else if (v === 'split_mesa') {
        // Split canyon mesa glowing with gold & violet fractures
        pxRect(ctx, 0, 0, PW, 75, '#14091E');
        pxRect(ctx, 0, 75, PW, 35, '#3B1528');
        pxRect(ctx, 0, 38, 112, 74, '#44403C');
        pxRect(ctx, 206, 30, 114, 82, '#44403C');
        // Central glowing cleft
        const pulseW = 4 + (Math.floor(t * 3) % 3);
        pxRect(ctx, 156 - pulseW / 2, 46, pulseW, 66, '#C084FC');
        pxRect(ctx, 155, 50, 2, 62, '#FDE047');
        pxRect(ctx, 0, 112, PW, 68, '#292524');
        drawPixelEnemy(ctx, 212, 112, '#292524', '#F59E0B', true);
        drawPixelVesper(ctx, 64, 112, t, effectiveTone);
        drawPixelHero(ctx, 96, 112, t, heroClass, heroGender);
        drawPixelAlly(ctx, 128, 112, '#57534E', '#F59E0B', '#78350F');
      } else {
        // 'storm_wall' — Dawn over Valenport / Parted Storm to Terravora
        pxRect(ctx, 0, 116, PW, 64, '#0B1D3A');
        // Distant red sandstone cliffs on right
        pxRect(ctx, 210, 82, 110, 38, '#7C2D12');
        pxRect(ctx, 232, 68, 42, 16, '#B45309');
        // Expedition ship at Valenport pier
        pxRect(ctx, 0, 102, 154, 78, '#334155');
        pxRect(ctx, 134, 88, 46, 22, '#78350F');
        pxRect(ctx, 154, 52, 3, 36, '#451A03');
        pxRect(ctx, 157, 56, 16, 22, '#F8FAFC');
        drawPixelVesper(ctx, 52, 102, t, effectiveTone);
        drawPixelHero(ctx, 78, 102, t, heroClass, heroGender);
        drawPixelAlly(ctx, 104, 102, '#1E3A5F', '#FBBF24', '#CBD5E1');
      }

      // Flash FX Overlay
      if ((activeFx === 'flash_violet' || activeFx === 'flash_white') && fxAge < 0.25) {
        ctx.fillStyle =
          activeFx === 'flash_violet'
            ? `rgba(216,180,254,${0.65 * (1 - fxAge / 0.25)})`
            : `rgba(255,255,255,${0.65 * (1 - fxAge / 0.25)})`;
        ctx.fillRect(0, 0, PW, PH);
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [beat.id, beat.lanternTone, beat.vignette, heroClass, heroGender, paused, shotIndex, activeFx]);

  return (
    <div className="relative w-full h-full bg-[#05070C] overflow-hidden select-none flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={PW}
        height={PH}
        className="w-full h-full block pixelated object-contain"
        style={{ imageRendering: 'pixelated' }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#070A12] via-[#070A12]/40 to-transparent" />
    </div>
  );
};
