import { useEffect, useState } from 'react';
import { AppState, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  SensorType,
  cancelAnimation,
  useAnimatedSensor,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

/**
 * The welcome screen's soft, slightly magic backdrop (Bob 2026-12-20): a pastel gradient sky, large blurry colour
 * clouds and a few quietly twinkling sparkles. With the phone's gravity sensor (Reanimated's `useAnimatedSensor`,
 * no extra native module, same trick as Dobranoc) the layers slide against the tilt at different depths.
 *
 * Calm rules (docs/DESIGN.md): nothing faster than ≈ 3 s per cycle, opacity ≤ 0.8, never strobing. With iOS /
 * Android Reduce Motion the picture stays still (gradient + clouds + sparkles at rest, no sensor) and while the app
 * is in the background the sensor is off.
 *
 * DEV: nothing special; the simulator has no accelerometer, so the tilt stays at 0 there.
 */

type Tilt = { x: number; y: number };

const SKY = 'linear-gradient(170deg, #FFF1D9 0%, #FFE3EC 34%, #EADFFB 68%, #D8ECFB 100%)';

/** soft colour clouds: fraction of width/height of the centre, size as a fraction of the longer side, tilt in points */
const CLOUDS = [
  { x: 0.12, y: 0.14, r: 0.5, c: 'rgba(255, 196, 216, 0.75)', d: 26 },
  { x: 0.92, y: 0.3, r: 0.42, c: 'rgba(190, 215, 255, 0.7)', d: 18 },
  { x: 0.22, y: 0.86, r: 0.5, c: 'rgba(196, 238, 214, 0.7)', d: 32 },
  { x: 0.88, y: 0.9, r: 0.4, c: 'rgba(255, 226, 168, 0.7)', d: 22 },
  { x: 0.55, y: 0.5, r: 0.36, c: 'rgba(224, 204, 250, 0.55)', d: 12 },
] as const;

/** sparkles: position as fractions, size in points, twinkle period (ms, always ≥ 2.6 s), delay, tilt depth */
const SPARKLES = [
  { x: 0.16, y: 0.1, s: 12, p: 3600, w: 0, d: 40 },
  { x: 0.78, y: 0.07, s: 9, p: 4200, w: 700, d: 52 },
  { x: 0.9, y: 0.22, s: 14, p: 3900, w: 1500, d: 36 },
  { x: 0.08, y: 0.36, s: 8, p: 4600, w: 300, d: 56 },
  { x: 0.34, y: 0.2, s: 7, p: 3300, w: 2100, d: 60 },
  { x: 0.62, y: 0.16, s: 10, p: 4400, w: 1100, d: 44 },
  { x: 0.94, y: 0.52, s: 8, p: 3700, w: 2600, d: 50 },
  { x: 0.05, y: 0.62, s: 11, p: 4100, w: 900, d: 38 },
  { x: 0.28, y: 0.78, s: 8, p: 3500, w: 1800, d: 58 },
  { x: 0.72, y: 0.74, s: 12, p: 4300, w: 400, d: 42 },
  { x: 0.5, y: 0.93, s: 9, p: 3800, w: 2300, d: 54 },
  { x: 0.84, y: 0.9, s: 7, p: 4700, w: 1300, d: 48 },
] as const;


/** mixes two #RRGGBB colours (t = share of b) */
function mix(a: string, b: string, t: number) {
  const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const c = (i: number) => Math.round(n(a, i) * (1 - t) + n(b, i) * t).toString(16).padStart(2, '0');
  return `#${c(0)}${c(1)}${c(2)}`;
}

/** the sky of a world: its pastel tint lightened at the top, with a lavender-blue dusk at the bottom */
const skyOf = (tint: string) => `linear-gradient(170deg, ${mix(tint, '#FFFFFF', 0.4)} 0%, ${tint} 36%, ${mix(tint, '#B9A8E0', 0.35)} 72%, ${mix(tint, '#9CC4F0', 0.4)} 100%)`;

/** rising soap bubbles: x as a fraction of the width, size in points, seconds to cross the screen, sway in points */
const BUBBLES = [
  { x: 0.1, s: 34, p: 21, a: 14, o: 0.0 },
  { x: 0.28, s: 20, p: 17, a: 10, o: 0.45 },
  { x: 0.46, s: 44, p: 26, a: 18, o: 0.2 },
  { x: 0.63, s: 26, p: 19, a: 12, o: 0.7 },
  { x: 0.8, s: 38, p: 24, a: 16, o: 0.35 },
  { x: 0.92, s: 18, p: 16, a: 9, o: 0.9 },
  { x: 0.36, s: 30, p: 22, a: 13, o: 0.6 },
  { x: 0.7, s: 22, p: 18, a: 11, o: 0.1 },
  { x: 0.18, s: 24, p: 20, a: 12, o: 0.8 },
] as const;

/** soft beams of light from the top corner: left (fraction of width), width, rotation (deg), sway period (s) */
const RAYS = [
  { l: 0.05, w: 90, r: -18, p: 11 },
  { l: 0.32, w: 150, r: -10, p: 14 },
  { l: 0.62, w: 110, r: -4, p: 12 },
] as const;

function Bubble({ cfg, W, H, still }: { cfg: (typeof BUBBLES)[number]; W: number; H: number; still: boolean }) {
  const t = useSharedValue<number>(cfg.o);
  useEffect(() => {
    if (still) return;
    t.set(withRepeat(withTiming(cfg.o + 1, { duration: cfg.p * 1000, easing: Easing.linear }), -1));
    return () => cancelAnimation(t);
  }, [still, cfg, t]);
  const style = useAnimatedStyle(() => {
    const k = t.value % 1;
    return {
      opacity: Math.min(1, k * 6) * Math.min(1, (1 - k) * 6) * 0.55,
      transform: [{ translateX: Math.sin(k * Math.PI * 4) * cfg.a }, { translateY: H + cfg.s - k * (H + cfg.s * 2) }],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.abs,
        {
          left: W * cfg.x,
          top: 0,
          width: cfg.s,
          height: cfg.s,
          borderRadius: cfg.s,
          borderWidth: 1.5,
          borderColor: 'rgba(255,255,255,0.9)',
          backgroundImage: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.25) 22%, rgba(220,235,255,0.18) 70%, rgba(255,255,255,0.35) 100%)',
        },
        style,
      ]}
    />
  );
}

function Ray({ cfg, W, H, still }: { cfg: (typeof RAYS)[number]; W: number; H: number; still: boolean }) {
  const sway = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    sway.set(withRepeat(withTiming(1, { duration: cfg.p * 1000, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(sway);
  }, [still, cfg, sway]);
  const style = useAnimatedStyle(() => ({ opacity: 0.18 + 0.2 * sway.value, transform: [{ rotate: `${cfg.r + 4 * (sway.value - 0.5)}deg` }] }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.abs,
        { left: W * cfg.l, top: -H * 0.1, width: cfg.w, height: H * 1.3, backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 85%)', transformOrigin: 'top center' },
        style,
      ]}
    />
  );
}

/** a slowly breathing wash of colour (the "aurora") */
function Aurora({ W, H, still, tint }: { W: number; H: number; still: boolean; tint?: string }) {
  // in a world's / level's own colour: one wash of a deeper shade, one of a lighter one
  const deep = tint ? `${mix(tint, '#7A5FB0', 0.3)}B3` : 'rgba(255,200,222,0.65)';
  const light = tint ? `${mix(tint, '#FFFFFF', 0.6)}B3` : 'rgba(190,225,255,0.65)';
  const b = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    b.set(withRepeat(withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(b);
  }, [still, b]);
  const a = useAnimatedStyle(() => ({ opacity: 0.25 + 0.45 * b.value }));
  const c = useAnimatedStyle(() => ({ opacity: 0.7 - 0.45 * b.value }));
  return (
    <>
      <Animated.View pointerEvents="none" style={[styles.abs, { left: 0, top: 0, width: W, height: H, backgroundImage: `linear-gradient(200deg, ${deep} 0%, rgba(255,255,255,0) 60%)` }, a]} />
      <Animated.View pointerEvents="none" style={[styles.abs, { left: 0, top: 0, width: W, height: H, backgroundImage: `linear-gradient(20deg, ${light} 0%, rgba(255,255,255,0) 60%)` }, c]} />
    </>
  );
}

function useAppActive() {
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  return active;
}

/** mounted only while tilt is on: gravity → a smoothed −1…1 tilt against a slowly re-centring rest pose */
function TiltSensor({ tilt }: { tilt: SharedValue<Tilt> }) {
  const sensor = useAnimatedSensor(SensorType.GRAVITY, { interval: 33 });
  const f = useSharedValue({ fx: 0, fy: 0, bx: 0, by: 0, init: 0 });
  useFrameCallback((fr) => {
    const g = sensor.sensor.get();
    const m = Math.hypot(g.x, g.y, g.z);
    if (m < 0.01) return;
    const gx = g.x / m;
    const gy = Math.atan2(g.y, g.z);
    const dt = Math.min(0.1, (fr.timeSincePreviousFrame ?? 16) / 1000);
    const s = { ...f.get() };
    if (!s.init) {
      s.fx = s.bx = gx;
      s.fy = s.by = gy;
      s.init = 1;
    }
    let dy = gy;
    while (dy - s.fy > Math.PI) dy -= 2 * Math.PI;
    while (dy - s.fy < -Math.PI) dy += 2 * Math.PI;
    const a = 1 - Math.exp(-dt / 0.6);
    const b = 1 - Math.exp(-dt / 10);
    s.fx += (gx - s.fx) * a;
    s.fy += (dy - s.fy) * a;
    s.bx += (s.fx - s.bx) * b;
    s.by += (s.fy - s.by) * b;
    const soft = (v: number) => v / Math.sqrt(1 + v * v);
    tilt.set({ x: soft((s.fx - s.bx) / 0.09), y: soft((s.fy - s.by) / 0.09) });
    f.set(s);
  });
  return null;
}

function Cloud({ cfg, W, H, tilt }: { cfg: (typeof CLOUDS)[number]; W: number; H: number; tilt: SharedValue<Tilt> }) {
  const size = Math.max(W, H) * cfg.r;
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: -tilt.value.x * cfg.d }, { translateY: tilt.value.y * cfg.d * 0.8 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.abs,
        {
          width: size,
          height: size,
          left: W * cfg.x - size / 2,
          top: H * cfg.y - size / 2,
          backgroundImage: `radial-gradient(circle closest-side, ${cfg.c} 0%, rgba(255,255,255,0) 100%)`,
        },
        style,
      ]}
    />
  );
}

function Sparkle({ cfg, W, H, tilt, still }: { cfg: (typeof SPARKLES)[number]; W: number; H: number; tilt: SharedValue<Tilt>; still: boolean }) {
  const glow = useSharedValue(still ? 0.55 : 0.25);
  useEffect(() => {
    if (still) return;
    glow.set(
      withDelay(
        cfg.w,
        withRepeat(
          withSequence(
            withTiming(0.8, { duration: cfg.p / 2, easing: Easing.inOut(Easing.quad) }),
            withTiming(0.2, { duration: cfg.p / 2, easing: Easing.inOut(Easing.quad) }),
          ),
          -1,
        ),
      ),
    );
    return () => cancelAnimation(glow);
  }, [still, cfg, glow]);
  const style = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ translateX: -tilt.value.x * cfg.d }, { translateY: tilt.value.y * cfg.d * 0.8 }, { scale: 0.85 + glow.value * 0.3 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.abs, { width: cfg.s, height: cfg.s, borderRadius: cfg.s, left: W * cfg.x, top: H * cfg.y, backgroundImage: 'radial-gradient(circle closest-side, #FFFFFF 0%, rgba(255,255,255,0.0) 100%)' }, style]}
    >
      {/* a small cross gives the glint a star shape */}
      <View style={[styles.ray, { width: cfg.s * 2.2, height: 1.5, left: -cfg.s * 0.6, top: cfg.s / 2 - 0.75 }]} />
      <View style={[styles.ray, { width: 1.5, height: cfg.s * 2.2, top: -cfg.s * 0.6, left: cfg.s / 2 - 0.75 }]} />
    </Animated.View>
  );
}

/**
 * Full-screen magic backdrop: place it FIRST inside a `flex: 1` parent; it fills that parent behind the rest.
 * `tint`: the world's pastel (default: the start screen's rose / lavender / sky). `calm`: for the game itself and
 * the lists, fewer and fainter things (one beam, 6 bubbles, softer clouds) so nothing competes with the pictures.
 */
export function MagicBackground({ tint, calm = false }: { tint?: string; calm?: boolean }) {
  const { width: W, height: H } = useWindowDimensions();
  const reduced = useReducedMotion();
  const active = useAppActive();
  const tilt = useSharedValue<Tilt>({ x: 0, y: 0 });
  const on = !reduced && active;
  useEffect(() => {
    if (!on) tilt.set({ x: 0, y: 0 });
  }, [on, tilt]);
  const bubbles = calm ? BUBBLES.slice(0, 6) : BUBBLES;
  const sparkles = calm ? SPARKLES.slice(0, 6) : SPARKLES;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip, { backgroundImage: tint ? skyOf(tint) : SKY }]}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, calm && styles.faint]}>
        <Aurora W={W} H={H} still={reduced} tint={tint} />
        {CLOUDS.map((c, i) => (
          <Cloud key={i} cfg={c} W={W} H={H} tilt={tilt} />
        ))}
      </View>
      {(calm ? RAYS.slice(1, 2) : RAYS).map((r, i) => (
        <Ray key={i} cfg={r} W={W} H={H} still={reduced} />
      ))}
      {bubbles.map((b, i) => (
        <Bubble key={i} cfg={b} W={W} H={H} still={reduced} />
      ))}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {sparkles.map((sp, i) => (
          <Sparkle key={i} cfg={sp} W={W} H={H} tilt={tilt} still={reduced} />
        ))}
      </View>
      {on ? <TiltSensor tilt={tilt} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  abs: { position: 'absolute' },
  faint: { opacity: 0.85 },
  ray: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 1 },
});
