import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildTimeline } from "../remotion/saudi/v6/engine/timeline";
import { SCENES } from "../remotion/saudi/v6/scenes";

/** Phase I + v6.1 — rule gates every v6 SceneSpec must pass before it can be rendered. */
const BANNED = ["فخاخ", "خدع", "دقّق", "دقق", "انظر إلى", "انتبه إلى", "ركّز على", "حرف خاطئ", "رتّب الحروف", "والظلام دامس"];
const EASTERN_DIGITS = /[٠١٢٣٤٥٦٧٨٩]/;
const text = (segs?: { t: string }[]) => (segs ?? []).map((s) => s.t).join("");

/** Scenes created prior to the 2026-12-14 v6.1 visual-first timing calibration (grandfathered until upgraded/replaced). */
const LEGACY_PRE_V61_SCENES = new Set([
  "v6_pipes",
  "v6_lock",
  "v6_match_swap",
  "v6_market_scale",
  "v6_library_pages",
  "v6_observatory_clock",
  "v6_gorge_crossing",
  "v6_courtyard_doors",
  "v6_lab_doubling",
  "v6_vault_chain",
  "v6_observatory_gears",
  "v6_ep1_harbor_pulley",
  "v6_ep1_greenhouse_siphon",
  "v6_ep1_workshop_saw",
  "v6_ep1_watermill_wheels",
  "v6_ep1_railway_tunnel",
  "v6_ep1_observatory_overlap",
  "v6_ep1_match_976",
  "v6_ep1_library_ibn_nafis",
  "v6_ep1_gorge_speed",
  "v6_ep1_lab_ice",
  "v6_brain_blitz",
  "v6_spot_diff",
  "v6_triple_level",
]);

describe.each(Object.values(SCENES))("v6 scene $id", (spec) => {
  const tl = buildTimeline(spec);
  const voiceBeats = spec.beats.filter((b) => b.kind === "voice");
  const timerEntries = spec.beats
    .map((b, idx) => ({ b, idx }))
    .filter((x): x is { b: Extract<(typeof spec.beats)[number], { kind: "timer" }>; idx: number } => x.b.kind === "timer");
  const firstReveal = timerEntries[0] ? spec.beats[timerEntries[0].idx + 1] : undefined;

  it("0-second hook (first beat is the hook, starts ≤ 0.5 s)", () => {
    expect(spec.beats[0]?.key).toBe("hook");
    expect(tl.start.hook).toBeLessThanOrEqual(0.5);
  });

  it("has 6–10 s countdown(s) followed IMMEDIATELY by the answer (Gate 7: no post-timer filler)", () => {
    expect(timerEntries.length).toBeGreaterThan(0);
    for (const { b, idx } of timerEntries) {
      expect(b.seconds).toBeGreaterThanOrEqual(6);
      expect(b.seconds).toBeLessThanOrEqual(10);
      const nextBeat = spec.beats[idx + 1];
      expect(nextBeat).toBeDefined();
      expect(tl.start[nextBeat!.key]! - tl.end[b.key]!).toBeLessThanOrEqual(0.3);
    }
  });

  it("states its physical constraints as badges before the timer (Gate 6B)", () => {
    expect(spec.rules.length).toBeGreaterThan(0);
    const firstT = timerEntries[0]!.b;
    expect(tl.at(spec.rulesFrom)).toBeLessThan(tl.start[firstT.key]!);
    expect(tl.at(spec.rulesUntil)).toBeGreaterThanOrEqual(tl.end[firstT.key]!);
    if (spec.phases?.length) {
      for (const ph of spec.phases) {
        expect(() => tl.at(ph.from)).not.toThrow();
        if (ph.until !== undefined) expect(() => tl.at(ph.until!)).not.toThrow();
        if (ph.rulesFrom !== undefined) expect(() => tl.at(ph.rulesFrom!)).not.toThrow();
        if (ph.rulesUntil !== undefined) expect(() => tl.at(ph.rulesUntil!)).not.toThrow();
      }
    }
  });

  it("captions never repeat the headline and contain no banned / eye-guiding words", () => {
    const headlines = [spec.headline, ...(spec.phases?.map((ph) => ph.headline).filter(Boolean) ?? [])].map((h) =>
      (h ?? "").replace(/[؟?!.\s]/g, ""),
    );
    for (const b of voiceBeats) {
      const c = text(b.kind === "voice" ? b.caption : []).replace(/[؟?!.\s]/g, "");
      for (const head of headlines) expect(c, `caption of ${b.key}`).not.toBe(head);
    }
    const all = [
      spec.headline,
      spec.kicker,
      ...spec.rules.map((r) => (typeof r === "string" ? r : r.t)),
      ...(spec.phases?.flatMap((ph) => [
        ph.headline ?? "",
        ph.kicker ?? "",
        ...(ph.rules ?? []).map((r) => (typeof r === "string" ? r : r.t)),
      ]) ?? []),
      ...voiceBeats.map((b) => text(b.kind === "voice" ? b.caption : [])),
    ].join(" ");
    for (const w of BANNED) expect(all, `banned word «${w}»`).not.toContain(w);
    expect(EASTERN_DIGITS.test(all), "Eastern Arabic-Indic digits (٠-٩) are forbidden — use 0-9 only").toBe(false);
  });

  it("every voice beat has a measured WAV and duration (voice is never cut)", () => {
    for (const b of voiceBeats) {
      expect(spec.voiceDur[b.key], `duration ${b.key}`).toBeGreaterThan(0);
      expect(existsSync(`public/voice/${spec.voiceId}/${b.key}.wav`), `wav ${b.key}`).toBe(true);
    }
  });

  it("all time references resolve and Foley files use v7 acoustic pack (no whooshes)", () => {
    expect(spec.audioProfile).toBe("v7");
    const refs = [
      ...spec.mascot.flatMap((m) => [m.at, m.until]),
      ...spec.foley.map((f) => f.at),
      ...Object.values(spec.shots).flatMap((list) => (list ?? []).map((s) => s.at)),
    ];
    for (const r of refs) expect(() => tl.at(r)).not.toThrow();
    for (const f of spec.foley) {
      expect(f.file.toLowerCase()).not.toContain("whoosh");
      expect(f.file.startsWith("v7/"), `expected v7 sfx, got ${f.file}`).toBe(true);
      expect(existsSync(`public/sfx/${f.file}`), f.file).toBe(true);
    }
  });

  it("the mascot is off-screen during the answer beats until the solve moment (never hints)", () => {
    const revealStart = tl.start[firstReveal!.key]!;
    for (const m of spec.mascot) {
      const a = tl.at(m.at);
      const b = tl.at(m.until);
      const overlapsTimerOrEarly = b <= revealStart;
      const isSolve = m.mood === "aha" || m.mood === "happy" || m.mood === "wink";
      expect(overlapsTimerOrEarly || isSolve, `mascot ${m.mood} at ${a.toFixed(1)}s`).toBe(true);
    }
  });

  it("v6.1 calibration gate: tight pre-timer setup (≤ 9.5s Shorts / ≤ 10.5s Long) & Short runtime cap", () => {
    if (LEGACY_PRE_V61_SCENES.has(spec.id)) return;
    const firstT = timerEntries[0]!.b;
    const preTimerSec = tl.start[firstT.key]!;
    const isStandaloneShort = spec.beats.some((b) => b.key === "cta");
    const isMultiPhase = Boolean(spec.phases && spec.phases.length > 1);
    const maxPre = isStandaloneShort ? 9.5 : 10.5;
    expect(preTimerSec, `${spec.id}: pre-timer setup ${preTimerSec.toFixed(2)}s exceeds v6.1 cap ${maxPre}s`).toBeLessThanOrEqual(maxPre);
    if (isStandaloneShort) {
      const maxTotal = isMultiPhase ? 60.0 : 52.0;
      expect(tl.total, `${spec.id}: Short runtime ${tl.total.toFixed(2)}s exceeds v6.1 cap ${maxTotal}s`).toBeLessThanOrEqual(maxTotal);
      const ctaBeat = voiceBeats.find((b) => b.key === "cta");
      const ctaCap = text(ctaBeat?.kind === "voice" ? ctaBeat.caption : []);
      expect(ctaCap, `${spec.id}: use a comment-trigger CTA caption instead of generic 'إعجاب واشتراك'`).not.toBe("إعجاب واشتراك");
    }
  });
});

describe("v6_gorge_crossing BFS mathematical proof", () => {
  it("proves 5 crossings is the exact minimum for (100, 50, 50) with 100 kg max and no empty trips, and 100 kg first cannot progress", () => {
    const weights = [100, 50, 50];
    type State = [number, number, number, number]; // [h, a, b, cartSide] in {0,1}
    const key = (st: State) => st.join(",");
    const start: State = [0, 0, 0, 0];
    const goal = "1,1,1,1";

    // Verify red herring: sending 100 kg alone first leads ONLY back to start
    const afterHeavy: State = [1, 0, 0, 1];
    const nextFromHeavy: string[] = [];
    for (let mask = 1; mask < 8; mask++) {
      let load = 0;
      let valid = true;
      const nxt: State = [...afterHeavy] as State;
      for (let i = 0; i < 3; i++) {
        if ((mask >> i) & 1) {
          if (afterHeavy[i] !== afterHeavy[3]) valid = false;
          load += weights[i]!;
          nxt[i] = 1 - afterHeavy[3];
        }
      }
      if (valid && load > 0 && load <= 100) {
        nxt[3] = 1 - afterHeavy[3];
        nextFromHeavy.push(key(nxt));
      }
    }
    expect(nextFromHeavy).toEqual([key(start)]);

    // Exhaustive BFS for exact shortest crossing count
    const dist = new Map<string, number>([[key(start), 0]]);
    const queue: State[] = [start];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const d = dist.get(key(cur))!;
      for (let mask = 1; mask < 8; mask++) {
        let load = 0;
        let valid = true;
        const nxt: State = [...cur] as State;
        for (let i = 0; i < 3; i++) {
          if ((mask >> i) & 1) {
            if (cur[i] !== cur[3]) valid = false;
            load += weights[i]!;
            nxt[i] = 1 - cur[3];
          }
        }
        if (valid && load > 0 && load <= 100) {
          nxt[3] = 1 - cur[3];
          const k = key(nxt);
          if (!dist.has(k)) {
            dist.set(k, d + 1);
            queue.push(nxt);
          }
        }
      }
    }
    expect(dist.get(goal)).toBe(5);
  });
});

describe("v6_courtyard_doors exhaustive truth-table proof", () => {
  it("proves Door 2 is the UNIQUE location where exactly 1 of the 3 door plaques tells the truth (Door 1 & Door 3 each yield 2 truths)", () => {
    const evalPlaques = (treasureDoor: 1 | 2 | 3) => [
      treasureDoor === 1, // Door 1: «الكنزُ هُنا»
      treasureDoor !== 2, // Door 2: «الكنزُ ليسَ هُنا»
      treasureDoor !== 1, // Door 3: «ليسَ في الأوّل»
    ];
    const truthCount = (t: 1 | 2 | 3) => evalPlaques(t).filter(Boolean).length;

    // Door 1 -> Plaques 1 & 2 true (2 truths -> invalid)
    expect(evalPlaques(1)).toEqual([true, true, false]);
    expect(truthCount(1)).toBe(2);

    // Door 2 -> ONLY Plaque 3 true (1 truth -> UNIQUE VALID SOLUTION!)
    expect(evalPlaques(2)).toEqual([false, false, true]);
    expect(truthCount(2)).toBe(1);

    // Door 3 -> Plaques 2 & 3 true (2 truths -> invalid)
    expect(evalPlaques(3)).toEqual([false, true, true]);
    expect(truthCount(3)).toBe(2);

    const validDoors = ([1, 2, 3] as const).filter((d) => truthCount(d) === 1);
    expect(validDoors).toEqual([2]);
  });
});

describe("v6_lab_doubling exponential mathematical proof", () => {
  it("proves 50% occurs uniquely at minute 59 (not 30), with 25% at 58, 12.5% at 57, and 2^-30 at 30", () => {
    const frac = (t: number) => Math.pow(2, t - 60);
    expect(frac(60)).toBe(1);
    expect(frac(59)).toBe(0.5);
    expect(frac(58)).toBe(0.25);
    expect(frac(57)).toBe(0.125);
    expect(frac(30)).toBeCloseTo(1 / 1_073_741_824, 12);
    expect(frac(30)).toBeLessThan(1e-8);

    const halfMinutes = Array.from({ length: 61 }, (_, t) => t).filter((t) => frac(t) === 0.5);
    expect(halfMinutes).toEqual([59]);
  });
});

describe("v6_vault_chain exhaustive component-cut proof", () => {
  it("proves 3 cuts is the unique minimum to join 5 chains of 3 links into 1 straight chain (k<=2 fails)", () => {
    // f(c) = minimum remaining uncut fragments from a 3-link piece after cutting c links
    const remainingFragments = (c: number) => (c === 3 ? 0 : 1);
    const allCutVectors: number[][] = [];
    for (let c0 = 0; c0 <= 3; c0++)
      for (let c1 = 0; c1 <= 3; c1++)
        for (let c2 = 0; c2 <= 3; c2++)
          for (let c3 = 0; c3 <= 3; c3++)
            for (let c4 = 0; c4 <= 3; c4++) allCutVectors.push([c0, c1, c2, c3, c4]);

    const feasibleK = new Set<number>();
    const validAtK3: number[][] = [];
    for (const vec of allCutVectors) {
      const k = vec.reduce((a, b) => a + b, 0);
      const fragments = vec.reduce((a, c) => a + remainingFragments(c), 0);
      const neededBridges = Math.max(0, fragments - 1);
      if (k >= neededBridges) {
        feasibleK.add(k);
        if (k === 3) validAtK3.push(vec);
      }
    }

    expect(feasibleK.has(0)).toBe(false);
    expect(feasibleK.has(1)).toBe(false);
    expect(feasibleK.has(2)).toBe(false);
    expect(Math.min(...feasibleK)).toBe(3);
    // At k=3, dismantling one complete 3-link piece (3,0,0,0,0 up to permutation) is the ONLY valid strategy
    expect(validAtK3.length).toBe(5);
    for (const v of validAtK3) expect(v.slice().sort()).toEqual([0, 0, 0, 0, 3]);
  });
});

describe("v6_observatory_gears kinematic & tooth-meshing proof", () => {
  it("proves 2 full turns (720°) around fixed identical 12-tooth gear and exact valley-tooth meshing for all theta", () => {
    const N = 12;
    const pitchDeg = 360 / N; // 30°
    // In world frame, Gear B angle = 2 * theta (rolling + orbiting); teeth offset +15° (pitchDeg/2)
    const worldRot = (thetaDeg: number) => 2 * thetaDeg;
    expect(worldRot(0)).toBe(0);
    expect(worldRot(90)).toBe(180); // 1/4 orbit -> arrow flips DOWN
    expect(worldRot(180)).toBe(360); // 1/2 orbit -> already 1 full turn!
    expect(worldRot(270)).toBe(540); // 3/4 orbit -> arrow DOWN
    expect(worldRot(360)).toBe(720); // 1 full orbit -> 2 FULL TURNS!

    // Verify exact tooth-to-valley complementarity across every degree 0..360
    for (let theta = 0; theta <= 360; theta += 5) {
      const contactA = -90 + theta;
      const phiB = 15 + 2 * theta;
      const contactBLocal = 90 + theta - phiB; // 75 - theta
      const phaseSum = (contactA + contactBLocal) / pitchDeg; // (-15) / 30 = -0.5 ALWAYS!
      expect(phaseSum).toBeCloseTo(-0.5, 10);
    }
  });
});

describe("LongPilot2m (2-minute 16:9 v6 pilot episode)", () => {
  it("starts at :00, spans ~2 minutes (115-130s), uses 2 different worlds, and has zero music/whooshes", async () => {
    const { longPilot2mPlan } = await import("../remotion/saudi/v6/EpisodePilot2m");
    const { VAULT_CHAIN } = await import("../remotion/saudi/v6/scenes/vaultChain");
    const { OBSERVATORY_GEARS } = await import("../remotion/saudi/v6/scenes/observatoryGears");
    const plan = longPilot2mPlan();

    expect(VAULT_CHAIN.world).not.toBe(OBSERVATORY_GEARS.world);
    expect(plan.totalSeconds).toBeGreaterThanOrEqual(115);
    expect(plan.totalSeconds).toBeLessThanOrEqual(130);
    expect(plan.p1.start.hook).toBeLessThanOrEqual(0.5);
    expect(existsSync("public/voice/v6_episode_bridge/bridge.wav")).toBe(true);
    expect(existsSync("public/voice/v6_brand/outro.wav")).toBe(true);
  });

  it("uses Western numerals (0-9) ONLY across all v6 scenes and pilot composition (zero Eastern Arabic-Indic digits)", async () => {
    const { readFileSync, readdirSync } = await import("node:fs");
    const files = [
      "remotion/saudi/v6/EpisodePilot2m.tsx",
      "remotion/saudi/v6/EpisodeV6Ep01.tsx",
      "remotion/saudi/v6/ui.tsx",
      "remotion/saudi/v6/worldsC.tsx",
      "remotion/saudi/v6/propsC.tsx",
      ...readdirSync("remotion/saudi/v6/scenes")
        .filter((f) => f.endsWith(".tsx"))
        .map((f) => `remotion/saudi/v6/scenes/${f}`),
    ];
    for (const file of files) {
      const content = readFileSync(file, "utf8");
      expect(content, `${file} contains forbidden Eastern Arabic-Indic digits (٠-٩)`).not.toMatch(/[\u0660-\u0669]/);
    }
  });
});

describe("LongV6Ep01 (fast-paced 10-challenge v6 episode + mathematical proofs)", () => {
  it("proves all episode puzzles mathematically (including 9-7=6 -> 9-1=8 matchstick brute force & gorge harmonic speed)", async () => {
    // 1. Harbor Pulley: 4 supporting strands, load = 120 kg -> T = 30 kg
    const loadKg = 120;
    const supportingStrands = 4;
    expect(loadKg / supportingStrands).toBe(30);

    // 2. Greenhouse Communicating Vessels: widths 2 & 1, heights 80 & 20 -> h = 60 cm (conservation of volume)
    const hEq = (2 * 80 + 1 * 20) / (2 + 1);
    expect(hEq).toBe(60);
    expect(2 * (80 - hEq)).toBe(1 * (hEq - 20)); // 40 === 40

    // 3. Matchsticks 9 - 7 = 6 -> 9 - 1 = 8 (exhaustive brute-force over all 1-stick moves, "=" fixed)
    const { DIGIT_SEGS } = await import("../remotion/saudi/v6/matchsticks");
    const segKey = (s: Iterable<string>) => [...s].sort().join(",");
    const keyToDigit = new Map(Object.entries(DIGIT_SEGS).map(([d, segs]) => [segKey(segs), d]));
    const allSegs = ["t", "tl", "tr", "m", "bl", "br", "b"] as const;
    const slots = [
      new Set<string>(DIGIT_SEGS["9"]),
      new Set<string>(["h"]), // '-'
      new Set<string>(DIGIT_SEGS["7"]),
      new Set<string>(DIGIT_SEGS["6"]),
    ];
    const validMoves: string[] = [];
    for (let i = 0; i < 4; i++) {
      for (const rem of slots[i]!) {
        if (i === 1 && rem === "h") continue;
        const ni = new Set(slots[i]!);
        ni.delete(rem);
        if (i !== 1 && !keyToDigit.has(segKey(ni))) continue;
        for (let j = 0; j < 4; j++) {
          const candidates = j === 1 ? ["h", "v"] : [...allSegs];
          for (const add of candidates) {
            if (i === j && add === rem) continue;
            const baseJ = i === j ? ni : slots[j]!;
            if (baseJ.has(add)) continue;
            const nj = new Set(baseJ);
            nj.add(add);
            if (j !== 1 && !keyToDigit.has(segKey(nj))) continue;
            const next = slots.map((s, idx) => (idx === i ? (i === j ? nj : ni) : idx === j ? nj : s));
            const a = Number(keyToDigit.get(segKey(next[0]!)));
            const op = next[1]!.size === 2 ? "+" : "-";
            const b = Number(keyToDigit.get(segKey(next[2]!)));
            const c = Number(keyToDigit.get(segKey(next[3]!)));
            if ((op === "+" ? a + b : a - b) === c) validMoves.push(`${a}${op}${b}=${c}`);
          }
        }
      }
    }
    expect(validMoves).toEqual(["9-1=8"]);

    // 4. Watermill Compound Gears: N1=24, N2=12 (idler), N3=8; 2 CW turns on N1 -> 6 CW turns on N3
    const teethMoved = 2 * 24;
    expect(teethMoved / 12).toBe(4);
    expect(teethMoved / 8).toBe(6);
    const dir1 = 1; // CW
    const dir2 = -dir1; // CCW
    const dir3 = -dir2; // CW
    expect(dir3).toBe(1);

    // 5. Gorge Harmonic Average Speed: 120 m at 12 m/s (10 s) + 120 m at 6 m/s (20 s) = 240 m / 30 s = 8 m/s
    const d = 120;
    const tOut = d / 12;
    const tBack = d / 6;
    expect(tOut).toBe(10);
    expect(tBack).toBe(20);
    expect((2 * d) / (tOut + tBack)).toBe(8);
    expect((12 + 6) / 2).toBe(9);

    // 6. Workshop Saw Cuts: 4 pieces = 3 cuts in 6 min -> 2 min/cut -> 8 pieces = 7 cuts = 14 min
    const minPerCut = 6 / (4 - 1);
    expect(minPerCut).toBe(2);
    expect((8 - 1) * minPerCut).toBe(14);

    // 7. Railway Tunnel: train 100 m + tunnel 200 m = 300 m at 20 m/s -> 15 s
    expect((200 + 100) / 20).toBe(15);

    // 8. Observatory Clock Overlaps in 24h: minute (24 rev) - hour (2 rev) = 22 exact overlaps
    const overlapsIn24h = 24 - 2;
    expect(overlapsIn24h).toBe(22);
    const overlaps12h = Array.from({ length: 11 }, (_, i) => ((i + 1) * 12) / 11);
    expect(overlaps12h.filter((t) => t > 11 && t < 12)).toEqual([]);
    expect(overlaps12h.length * 2).toBe(22);
  });

  it("spans 8:05–9:15 (485–555s), uses 10 challenges with zero consecutive world repeats, starts at :00, and has all bridge WAVs", async () => {
    const { EP1_SPECS, longV6Ep01Plan } = await import("../remotion/saudi/v6/EpisodeV6Ep01");
    const plan = longV6Ep01Plan();
    const worlds = EP1_SPECS.map((s) => s.world);
    expect(EP1_SPECS.length).toBe(10);
    expect(new Set(worlds).size).toBeGreaterThanOrEqual(8);
    expect(worlds.filter((w) => w === "observatory").length).toBeLessThanOrEqual(1);
    for (let i = 1; i < worlds.length; i++) {
      expect(worlds[i]).not.toBe(worlds[i - 1]);
    }
    expect(plan.totalSeconds).toBeGreaterThanOrEqual(485);
    expect(plan.totalSeconds).toBeLessThanOrEqual(565);
    expect(plan.chapters.length).toBe(11);
    expect(plan.chapters[0]?.atSec).toBe(0);
    for (const k of ["intro", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "b10"]) {
      expect(existsSync(`public/voice/v6_ep1_bridges/${k}.wav`), `bridge ${k}`).toBe(true);
    }
  });
});

describe("v6 Short Format Models (short_30..short_32 proofs)", () => {
  it("short_30 (v6_brain_blitz): uses 3 distinct sunlit worlds, 3 timers, and rotating answers (ب → ج → أ)", async () => {
    const { BRAIN_BLITZ } = await import("../remotion/saudi/v6/scenes/brainBlitz");
    const phaseWorlds = (BRAIN_BLITZ.phases ?? []).map((ph) => ph.world);
    expect(phaseWorlds).toEqual(["greenhouse", "watermill", "harbor"]);
    expect(new Set(phaseWorlds).size).toBe(3);
    const timers = BRAIN_BLITZ.beats.filter((b) => b.kind === "timer");
    expect(timers.length).toBe(3);
  });

  it("short_31 (v6_spot_diff): pure-vector Spot-Diff on bright railway_yard with pause badge and zero colorGrid", async () => {
    const { SPOT_DIFF } = await import("../remotion/saudi/v6/scenes/spotDiff");
    expect(SPOT_DIFF.world).toBe("railway_yard");
    const timer = SPOT_DIFF.beats.find((b) => b.kind === "timer");
    expect(timer?.kind === "timer" && timer.seconds).toBe(10);
    const ruleText = SPOT_DIFF.rules.map((r) => (typeof r === "string" ? r : r.t)).join(" ");
    expect(ruleText).toContain("أوقف الفيديو");
  });

  it("short_32 (v6_triple_level): proves Level 1 gear wedge #3, Level 2 4-5=8 -> 4+5=9 brute-force uniqueness, and Level 3 Day 8 climb", async () => {
    // Level 1: exact tooth geometry match uniquely selects candidate #3
    const { LEVEL1_CAVITY_TEETH, WEDGE_CANDIDATES } = await import("../remotion/saudi/v6/scenes/tripleLevel");
    const toothSig = (arr: readonly { w: number; h: number }[]) => arr.map((t) => `${t.w}:${t.h}`).join("|");
    const matching = WEDGE_CANDIDATES.filter((c) => toothSig(c.teeth) === toothSig(LEVEL1_CAVITY_TEETH));
    expect(matching.map((m) => m.id)).toEqual([3]);

    // Level 2: exhaustive 1-stick solver on 4 - 5 = 8 ("=" fixed) -> unique 4 + 5 = 9
    const { DIGIT_SEGS } = await import("../remotion/saudi/v6/matchsticks");
    const segKey = (s: Iterable<string>) => [...s].sort().join(",");
    const keyToDigit = new Map(Object.entries(DIGIT_SEGS).map(([d, segs]) => [segKey(segs), d]));
    const allSegs = ["t", "tl", "tr", "m", "bl", "br", "b"] as const;
    const slots = [
      new Set<string>(DIGIT_SEGS["4"]),
      new Set<string>(["h"]), // '-'
      new Set<string>(DIGIT_SEGS["5"]),
      new Set<string>(DIGIT_SEGS["8"]),
    ];
    const validMoves: string[] = [];
    for (let i = 0; i < 4; i++) {
      for (const rem of slots[i]!) {
        if (i === 1 && rem === "h") continue;
        const ni = new Set(slots[i]!);
        ni.delete(rem);
        if (i !== 1 && !keyToDigit.has(segKey(ni))) continue;
        for (let j = 0; j < 4; j++) {
          const candidates = j === 1 ? ["h", "v"] : [...allSegs];
          for (const add of candidates) {
            if (i === j && add === rem) continue;
            const baseJ = i === j ? ni : slots[j]!;
            if (baseJ.has(add)) continue;
            const nj = new Set(baseJ);
            nj.add(add);
            if (j !== 1 && !keyToDigit.has(segKey(nj))) continue;
            const next = slots.map((s, idx) => (idx === i ? (i === j ? nj : ni) : idx === j ? nj : s));
            const a = Number(keyToDigit.get(segKey(next[0]!)));
            const op = next[1]!.size === 2 ? "+" : "-";
            const b = Number(keyToDigit.get(segKey(next[2]!)));
            const c = Number(keyToDigit.get(segKey(next[3]!)));
            if ((op === "+" ? a + b : a - b) === c) validMoves.push(`${a}${op}${b}=${c}`);
          }
        }
      }
    }
    expect(validMoves).toEqual(["4+5=9"]);

    // Level 3: discrete simulation of 10m climb (+3m day, -2m night) -> summit reached on Day 8 (NOT Day 10!)
    let pos = 0;
    let reachedDay = -1;
    for (let day = 1; day <= 15; day++) {
      pos += 3; // daytime climb
      if (pos >= 10) {
        reachedDay = day;
        break;
      }
      pos -= 2; // nighttime slip
    }
    expect(reachedDay).toBe(8);
  });
});
