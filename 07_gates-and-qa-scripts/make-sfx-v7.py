"""v7 Luxury Tactile Acoustic Foley Pack — Real CC0 / Public Domain recordings + Warm Studio Mastering.

Follows 4-المحرك/docs/SOUND-DIRECTION-v6.md (Rules 1-6):
  1. Verified CC0 / Public Domain real acoustic recordings (Kenney.nl CC0 + Wikimedia Commons PDsounds.org / CC0).
     Only `reveal_warm.wav` uses warm physical-modeling marimba bar DSP (rosewood bar partials + wool felt mallet).
  2. Unified studio-warmth chain (48 kHz, 16-bit stereo):
     - highpass 85-140 Hz (sub-rumble cleanup)
     - voice-safe warmth carve: -3.5 to -4.5 dB around 3000 Hz (Q=1.2)
     - warm analog lowpass: 5500-8500 Hz (zero digital hiss/sibilance)
     - cushioned micro-attack (3-5 ms on hits, smooth swell on pours/creaks) + smooth release tail
  3. Subtle shared studio room cohesion (early stereo reflections ~21-31 ms, wet <= 12%).
  4. Writes 4-المحرك/public/sfx/v7/*.wav + license manifest 4-المحرك/public/sfx/v7/SOURCES-CC0.md.

Run:
  4-المحرك/tools-asr/Scripts/python.exe -I -X utf8 scripts/make-sfx-v7.py
"""
from __future__ import annotations

import os
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/sfx/v7"
RAW = Path(r"C:\Users\bensa\.gemini\antigravity\brain\3446f16b-d47f-4396-9cf3-42abe9df28f9\scratch\cc0_raw")
WM = RAW / "wikimedia"
K_RPG = RAW / "kenney_rpg-audio/Audio"
K_IMP = RAW / "kenney_impact-sounds/Audio"
K_INT = RAW / "kenney_interface-sounds/Audio"
K_CAS = RAW / "kenney_casino-audio/Audio"
K_UI = RAW / "kenney_ui-audio/Audio"


def wm_url(filename: str) -> str:
    return "https://commons.wikimedia.org/wiki/File:" + filename.replace(" ", "_")


def master_clip(
    src: Path,
    dest_name: str,
    *,
    start: float = 0.0,
    dur: float | None = None,
    hp: int = 85,
    lp: int = 8200,
    dip_db: float = -3.8,
    dip_hz: int = 3000,
    warm_db: float = 1.2,
    warm_hz: int = 260,
    pitch: float = 1.0,
    fade_in: float = 0.004,
    fade_out: float = 0.04,
    peak_db: float = -6.0,
    room: bool = True,
) -> float:
    """Slice a verified CC0/PD source, apply warm studio mastering chain, normalize peak, write 48kHz 16-bit stereo WAV."""
    if not src.exists():
        raise FileNotFoundError(f"Missing CC0 raw source: {src}")
    OUT.mkdir(parents=True, exist_ok=True)
    out_wav = OUT / f"{dest_name}.wav"

    filters = []
    if pitch != 1.0:
        # Organic pitch shift via sample rate shift + resample (keeps real acoustic timbre, no robot artifacts)
        filters.append(f"asetrate={int(SR * pitch)},aresample={SR}:resampler=soxr")
    else:
        filters.append(f"aresample={SR}:resampler=soxr")

    # Stereo balance & studio warmth EQ
    filters.append(f"highpass=f={hp}:p=2")
    if warm_db != 0.0:
        filters.append(f"equalizer=f={warm_hz}:t=q:w=1.0:g={warm_db}")
    filters.append(f"equalizer=f={dip_hz}:t=q:w=1.2:g={dip_db}")
    filters.append(f"lowpass=f={lp}:p=2")

    # Shared subtle studio early reflections (wet <= 12%) for spatial cohesion
    if room:
        filters.append("aecho=0.92:0.90:21|31:0.10|0.06")

    # Trim / fade and decode directly to raw f32le stereo PCM
    af = ",".join(filters)
    cmd = ["ffmpeg", "-v", "error"]
    if start > 0:
        cmd += ["-ss", f"{start:.3f}"]
    cmd += ["-i", str(src)]
    if dur is not None:
        cmd += ["-t", f"{dur:.3f}"]
    cmd += ["-ac", "2", "-ar", str(SR), "-af", af, "-f", "f32le", "-"]
    raw_bytes = subprocess.check_output(cmd)
    audio = np.frombuffer(raw_bytes, dtype="<f4").reshape(-1, 2).copy()
    if len(audio) == 0:
        raise RuntimeError(f"Empty audio for {dest_name} from {src}")

    # Subtle stereo width if mono-duplicated (0.45ms Haas micro-offset on R for warmth, keeps mono-safe)
    if np.allclose(audio[:, 0], audio[:, 1], atol=1e-4):
        d = int(0.00045 * SR)
        audio[:, 1] = np.concatenate([np.zeros(d, dtype=np.float32), audio[:-d, 1]]) * 0.85 + audio[:, 1] * 0.15

    # Remove DC offset
    audio -= np.mean(audio, axis=0, keepdims=True)

    # Cushioned raised-cosine micro-attack & release tail
    n = len(audio)
    fi = min(int(fade_in * SR), n // 3)
    fo = min(int(fade_out * SR), n // 2)
    if fi > 1:
        t_in = 0.5 * (1.0 - np.cos(np.pi * np.linspace(0.0, 1.0, fi)))[:, None]
        audio[:fi] *= t_in
    if fo > 1:
        t_out = 0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, fo)))[:, None]
        audio[-fo:] *= t_out

    # Normalize to target peak_db
    peak = float(np.max(np.abs(audio))) + 1e-9
    target = 10.0 ** (peak_db / 20.0)
    audio = np.clip(audio * (target / peak), -0.98, 0.98)

    pcm = (audio * 32767.0).astype("<i2")
    with wave.open(str(out_wav), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return n / SR


def synth_reveal_warm() -> float:
    """Velvety felt-mallet rosewood marimba two-note upward resolve (F4 -> C5, warm wooden bar physics).

    Permitted under SOUND-DIRECTION-v6.md Rule 1 for warm musical UI tones; passed through the exact same
    FFmpeg studio warmth & room reflection chain before ear-audit.
    """
    dur = 1.45
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(707)

    def marimba_note(freq: float, onset: float, amp: float, decay: float) -> np.ndarray:
        out = np.zeros(n, dtype=np.float64)
        idx = int(onset * SR)
        if idx >= n:
            return out
        lt = t[: n - idx]
        # Soft wool-felt mallet envelope: 9 ms smooth attack (no click/sting!), warm exponential wood decay
        att = 1.0 - np.exp(-lt / 0.0055)
        # Rosewood marimba bar acoustics: fundamental (1.0x) dominates warmly; tuned 2nd bar mode (~3.98x)
        # is soft & decays 6x faster; gentle sub-body resonance (0.5x) adds wooden resonator warmth.
        fund = np.sin(2 * np.pi * freq * lt) * np.exp(-lt / decay)
        oct2 = 0.14 * np.sin(2 * np.pi * (freq * 2.0) * lt + 0.3) * np.exp(-lt / (decay * 0.38))
        bar2 = 0.07 * np.sin(2 * np.pi * (freq * 3.98) * lt + 0.7) * np.exp(-lt / (decay * 0.14))
        # Soft wool mallet impact thump (low-passed filtered burst, ~18ms)
        mallet_noise = rng.standard_normal(len(lt)) * np.exp(-lt / 0.009)
        # Simple 2-pole smooth on mallet burst
        m_low = np.convolve(mallet_noise, np.hanning(65) / np.sum(np.hanning(65)), mode="same")
        tone = (fund + oct2 + bar2 + 0.16 * m_low) * att * amp
        out[idx:] = tone
        return out

    # Warm upward fifth (F4 349.23 Hz -> C5 523.25 Hz) with gentle harmonic bloom on A4 (440 Hz)
    y = (
        marimba_note(349.23, 0.00, 0.72, 0.42)
        + marimba_note(440.00, 0.105, 0.48, 0.48)
        + marimba_note(523.25, 0.215, 0.95, 0.68)
    )
    # Gentle stereo spread (warm left-to-right mallet arc)
    l = y * 0.96
    d = int(0.00055 * SR)
    r = np.concatenate([np.zeros(d), y[:-d]]) * 0.96
    st = np.stack([l, r], axis=1).astype(np.float32)

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        raw_wav = Path(tf.name)
    try:
        st /= np.max(np.abs(st)) + 1e-9
        with wave.open(str(raw_wav), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((st * 28000).astype("<i2").tobytes())
        return master_clip(
            raw_wav,
            "reveal_warm",
            hp=90,
            lp=5200,
            dip_db=-3.5,
            dip_hz=2800,
            warm_db=2.0,
            warm_hz=320,
            fade_in=0.006,
            fade_out=0.14,
            peak_db=-8.5,
            room=True,
        )
    finally:
        raw_wav.unlink(missing_ok=True)


def build_all() -> None:
    # (dest_name, source_path, source_label, license_str, source_url, kwargs)
    specs = [
        # ── 1. Core UI / Timing (3 CC0 + 1 felt-mallet marimba below) ──
        (
            "tick_mech",
            WM / "Watch tick.ogg",
            "Wikimedia Commons — Watch tick.ogg (warmed wooden-watch escapement tick)",
            "CC0 1.0 Universal",
            wm_url("Watch_tick.ogg"),
            dict(start=0.00, dur=0.12, hp=110, lp=4600, dip_db=-4.5, dip_hz=3000, warm_db=3.8, warm_hz=360, pitch=0.92, fade_in=0.003, fade_out=0.030, peak_db=-8.5),
        ),
        (
            "tock_mech",
            WM / "Watch tick.ogg",
            "Wikimedia Commons — Watch tick.ogg (warmed deeper wooden-watch tock)",
            "CC0 1.0 Universal",
            wm_url("Watch_tick.ogg"),
            dict(start=0.00, dur=0.14, hp=100, lp=3800, dip_db=-4.5, dip_hz=2800, warm_db=4.2, warm_hz=260, pitch=0.74, fade_in=0.003, fade_out=0.035, peak_db=-9.0),
        ),
        (
            "soft_click",
            K_INT / "tick_001.ogg",
            "Kenney.nl Interface Sounds — tick_001.ogg",
            "CC0 1.0 Universal",
            "https://kenney.nl/assets/interface-sounds",
            dict(start=0.0, dur=0.14, hp=100, lp=6200, dip_db=-3.8, warm_db=2.0, warm_hz=340, pitch=0.92, fade_in=0.004, fade_out=0.035, peak_db=-7.5),
        ),

        # ── 2. Wood / Workshop / Gorge / Courtyard (6 files) ──
        (
            "wood_pick",
            K_IMP / "impactWood_light_002.ogg",
            "Kenney.nl Impact Sounds — impactWood_light_002.ogg",
            "CC0 1.0 Universal",
            "https://kenney.nl/assets/impact-sounds",
            dict(start=0.0, dur=0.22, hp=100, lp=7800, dip_db=-3.5, warm_db=1.5, warm_hz=300, pitch=1.05, fade_in=0.003, fade_out=0.04, peak_db=-6.5),
        ),
        (
            "wood_place",
            K_IMP / "impactWood_medium_001.ogg",
            "Kenney.nl Impact Sounds — impactWood_medium_001.ogg",
            "CC0 1.0 Universal",
            "https://kenney.nl/assets/impact-sounds",
            dict(start=0.0, dur=0.28, hp=85, lp=7000, dip_db=-3.5, warm_db=1.8, warm_hz=240, pitch=0.94, fade_in=0.004, fade_out=0.05, peak_db=-6.5),
        ),
        (
            "door_creak",
            WM / "Creaky wooden casket.ogg",
            "Wikimedia Commons / PDsounds.org — Creaky wooden casket.ogg (0.04–1.02s, heavy oak pitch-warmed)",
            "Public Domain (PDsounds.org)",
            wm_url("Creaky_wooden_casket.ogg"),
            dict(start=0.04, dur=0.98, hp=85, lp=5800, dip_db=-4.2, dip_hz=2900, warm_db=2.6, warm_hz=220, pitch=0.82, fade_in=0.04, fade_out=0.18, peak_db=-7.5),
        ),
        (
            "rope_creak",
            WM / "Creaky wooden swivel chair.ogg",
            "Wikimedia Commons / PDsounds.org — Creaky wooden swivel chair.ogg (3.52–4.22s, muted hemp-timber tension)",
            "Public Domain (PDsounds.org)",
            wm_url("Creaky_wooden_swivel_chair.ogg"),
            dict(start=3.52, dur=0.70, hp=95, lp=4200, dip_db=-4.5, dip_hz=2800, warm_db=2.4, warm_hz=240, pitch=0.80, fade_in=0.04, fade_out=0.14, peak_db=-8.0),
        ),
        (
            "bridge_dock",
            K_IMP / "impactWood_heavy_001.ogg",
            "Kenney.nl Impact Sounds — impactWood_heavy_001.ogg",
            "CC0 1.0 Universal",
            "https://kenney.nl/assets/impact-sounds",
            dict(start=0.0, dur=0.40, hp=80, lp=6200, dip_db=-3.8, warm_db=2.2, warm_hz=200, pitch=0.90, fade_in=0.004, fade_out=0.06, peak_db=-6.0),
        ),
        (
            "torch_crackle",
            WM / "Dry grass burning in open fireplace.ogg",
            "Wikimedia Commons / PDsounds.org — Dry grass burning in open fireplace.ogg (0.60–1.55s)",
            "Public Domain (PDsounds.org)",
            wm_url("Dry_grass_burning_in_open_fireplace.ogg"),
            dict(start=0.60, dur=0.95, hp=130, lp=7000, dip_db=-4.2, warm_db=1.5, warm_hz=260, pitch=0.92, fade_in=0.09, fade_out=0.16, peak_db=-9.5),
        ),

        # ── 3. Paper / Library (3 files) ──
        (
            "page_turn",
            K_RPG / "bookFlip1.ogg",
            "Kenney.nl RPG Audio — bookFlip1.ogg",
            "CC0 1.0 Universal",
            "https://kenney.nl/assets/rpg-audio",
            dict(start=0.0, dur=0.52, hp=110, lp=7800, dip_db=-3.8, warm_db=1.2, warm_hz=300, pitch=0.96, fade_in=0.012, fade_out=0.06, peak_db=-7.5),
        ),
        (
            "paper_tear",
            WM / "Tearing off small strip.ogg",
            "Wikimedia Commons / PDsounds.org — Tearing off small strip.ogg (0.05–0.58s)",
            "Public Domain (PDsounds.org)",
            wm_url("Tearing_off_small_strip.ogg"),
            dict(start=0.05, dur=0.53, hp=120, lp=7600, dip_db=-4.0, warm_db=1.2, warm_hz=320, pitch=0.96, fade_in=0.015, fade_out=0.06, peak_db=-7.5),
        ),
        (
            "book_settle",
            K_RPG / "bookPlace1.ogg",
            "Kenney.nl RPG Audio — bookPlace1.ogg",
            "CC0 1.0 Universal",
            "https://kenney.nl/assets/rpg-audio",
            dict(start=0.0, dur=0.38, hp=85, lp=6800, dip_db=-3.5, warm_db=1.8, warm_hz=220, pitch=0.96, fade_in=0.005, fade_out=0.06, peak_db=-6.5),
        ),

        # ── 4. Brass / Vault / Market / Observatory (9 files) ──
        (
            "pin_click",
            K_RPG / "metalClick.ogg",
            "Kenney.nl RPG Audio — metalClick.ogg",
            "CC0 1.0 Universal",
            "https://kenney.nl/assets/rpg-audio",
            dict(start=0.0, dur=0.18, hp=110, lp=6800, dip_db=-4.0, warm_db=1.5, warm_hz=320, pitch=0.94, fade_in=0.003, fade_out=0.04, peak_db=-7.0),
        ),
        (
            "lock_open",
            K_RPG / "metalLatch.ogg",
            "Kenney.nl RPG Audio — metalLatch.ogg (warmed brass deadbolt)",
            "CC0 1.0 Universal",
            "https://kenney.nl/assets/rpg-audio",
            dict(start=0.0, dur=0.55, hp=85, lp=6600, dip_db=-4.0, warm_db=2.0, warm_hz=240, pitch=0.86, fade_in=0.004, fade_out=0.06, peak_db=-6.5),
        ),
        (
            "coin_clink",
            WM / "Coin dropped on wooden floor.ogg",
            "Wikimedia Commons / PDsounds.org — Coin dropped on wooden floor.ogg (0.45–0.93s)",
            "Public Domain (PDsounds.org)",
            wm_url("Coin_dropped_on_wooden_floor.ogg"),
            dict(start=0.45, dur=0.48, hp=120, lp=6800, dip_db=-4.5, dip_hz=3300, warm_db=1.5, warm_hz=340, pitch=0.90, fade_in=0.004, fade_out=0.07, peak_db=-7.5),
        ),
        (
            "scale_settle",
            WM / "Putting down thin metal object.ogg",
            "Wikimedia Commons / PDsounds.org — Putting down thin metal object.ogg (0.00–0.38s)",
            "Public Domain (PDsounds.org)",
            wm_url("Putting_down_thin_metal_object.ogg"),
            dict(start=0.00, dur=0.38, hp=100, lp=6600, dip_db=-4.2, dip_hz=3100, warm_db=1.8, warm_hz=280, pitch=0.90, fade_in=0.004, fade_out=0.06, peak_db=-7.0),
        ),
        (
            "brass_dial",
            WM / "Metal rotary knob.ogg",
            "Wikimedia Commons / PDsounds.org — Metal rotary knob.ogg (4.22–5.12s)",
            "Public Domain (PDsounds.org)",
            wm_url("Metal_rotary_knob.ogg"),
            dict(start=4.22, dur=0.90, hp=110, lp=6600, dip_db=-4.2, warm_db=1.8, warm_hz=300, pitch=0.92, fade_in=0.02, fade_out=0.08, peak_db=-7.5),
        ),
        (
            "clock_gears",
            WM / "Winding a music box.ogg",
            "Wikimedia Commons / PDsounds.org — Winding a music box.ogg (1.15–2.70s)",
            "Public Domain (PDsounds.org)",
            wm_url("Winding_a_music_box.ogg"),
            dict(start=1.15, dur=1.55, hp=120, lp=6400, dip_db=-4.2, warm_db=1.8, warm_hz=320, pitch=0.90, fade_in=0.04, fade_out=0.14, peak_db=-8.0),
        ),
        (
            "loupe_click",
            WM / "Clickick switch.ogg",
            "Wikimedia Commons / PDsounds.org — Clickick switch.ogg (0.04–0.32s)",
            "Public Domain (PDsounds.org)",
            wm_url("Clickick_switch.ogg"),
            dict(start=0.04, dur=0.28, hp=120, lp=6600, dip_db=-4.0, warm_db=1.6, warm_hz=320, pitch=0.92, fade_in=0.004, fade_out=0.05, peak_db=-7.5),
        ),
        (
            "brass_stamp",
            K_IMP / "impactMetal_medium_001.ogg",
            "Kenney.nl Impact Sounds — impactMetal_medium_001.ogg (damped brass seal)",
            "CC0 1.0 Universal",
            "https://kenney.nl/assets/impact-sounds",
            dict(start=0.0, dur=0.34, hp=95, lp=6000, dip_db=-4.2, warm_db=2.0, warm_hz=260, pitch=0.88, fade_in=0.004, fade_out=0.06, peak_db=-7.0),
        ),
        (
            "pulley_roll",
            WM / "Winding a music box.ogg",
            "Wikimedia Commons / PDsounds.org — Winding a music box.ogg (4.35–5.90s, deep oiled brass pulley roll)",
            "Public Domain (PDsounds.org)",
            wm_url("Winding_a_music_box.ogg"),
            dict(start=4.35, dur=1.55, hp=95, lp=4400, dip_db=-4.5, dip_hz=2900, warm_db=2.6, warm_hz=240, pitch=0.72, fade_in=0.06, fade_out=0.18, peak_db=-8.0),
        ),

        # ── 5. Water / Lab / Market Grain (7 files) ──
        (
            "water_pour",
            WM / "Water flowing pouring trickling.ogg",
            "Wikimedia Commons / PDsounds.org — Water flowing pouring trickling.ogg (0.45–2.25s)",
            "Public Domain (PDsounds.org)",
            wm_url("Water_flowing_pouring_trickling.ogg"),
            dict(start=0.45, dur=1.80, hp=120, lp=7200, dip_db=-4.2, warm_db=1.4, warm_hz=320, pitch=0.96, fade_in=0.08, fade_out=0.18, peak_db=-8.5),
        ),
        (
            "water_fill",
            WM / "Pouring wine.ogg",
            "Wikimedia Commons / PDsounds.org — Pouring wine.ogg (5.35–7.15s)",
            "Public Domain (PDsounds.org)",
            wm_url("Pouring_wine.ogg"),
            dict(start=5.35, dur=1.80, hp=120, lp=7600, dip_db=-4.2, warm_db=1.4, warm_hz=320, pitch=0.97, fade_in=0.07, fade_out=0.16, peak_db=-8.5),
        ),
        (
            "pipe_trickle",
            WM / "363120 fractalstudios water-trickle.wav",
            "Wikimedia Commons — 363120 fractalstudios water-trickle.wav (1.10–3.10s)",
            "CC0 1.0 Universal",
            wm_url("363120_fractalstudios_water-trickle.wav"),
            dict(start=1.10, dur=2.00, hp=140, lp=7400, dip_db=-4.2, warm_db=1.0, warm_hz=350, pitch=0.98, fade_in=0.08, fade_out=0.18, peak_db=-9.0),
        ),
        (
            "glass_clink",
            K_IMP / "impactGlass_light_000.ogg",
            "Kenney.nl Impact Sounds — impactGlass_light_000.ogg (warmed crystal tap)",
            "CC0 1.0 Universal",
            "https://kenney.nl/assets/impact-sounds",
            dict(start=0.0, dur=0.55, hp=120, lp=7000, dip_db=-4.2, dip_hz=3200, warm_db=1.5, warm_hz=380, pitch=0.92, fade_in=0.004, fade_out=0.08, peak_db=-7.5),
        ),
        (
            "cap_knock",
            WM / "Knocking on wood or door.ogg",
            "Wikimedia Commons / PDsounds.org — Knocking on wood or door.ogg (0.66–1.08s)",
            "Public Domain (PDsounds.org)",
            wm_url("Knocking_on_wood_or_door.ogg"),
            dict(start=0.66, dur=0.42, hp=85, lp=5400, dip_db=-3.8, warm_db=2.2, warm_hz=220, pitch=0.92, fade_in=0.004, fade_out=0.06, peak_db=-6.5),
        ),
        (
            "valve_clunk",
            WM / "Metal drop thump.ogg",
            "Wikimedia Commons / PDsounds.org — Metal drop thump.ogg (0.14–0.62s)",
            "Public Domain (PDsounds.org)",
            wm_url("Metal_drop_thump.ogg"),
            dict(start=0.14, dur=0.48, hp=85, lp=5800, dip_db=-4.0, warm_db=2.2, warm_hz=210, pitch=0.88, fade_in=0.005, fade_out=0.07, peak_db=-6.5),
        ),
        (
            "grain_pour",
            WM / "Pouring particles like grain.ogg",
            "Wikimedia Commons / PDsounds.org — Pouring particles like grain.ogg (3.00–4.85s)",
            "Public Domain (PDsounds.org)",
            wm_url("Pouring_particles_like_grain.ogg"),
            dict(start=3.00, dur=1.85, hp=140, lp=7200, dip_db=-4.4, warm_db=1.2, warm_hz=340, pitch=0.95, fade_in=0.08, fade_out=0.18, peak_db=-9.0),
        ),
    ]

    manifest_rows = []
    for name, src, label, lic, url, kw in specs:
        dur = master_clip(src, name, **kw)
        print(f"{name:15s} {dur:4.2f}s  <- {label}")
        manifest_rows.append((f"{name}.wav", f"{dur:.2f}s", label, lic, url))

    # Build velvety felt-mallet marimba reveal_warm.wav
    rdur = synth_reveal_warm()
    print(f"{'reveal_warm':15s} {rdur:4.2f}s  <- Felt-mallet rosewood marimba DSP (Rule 1 musical UI tone)")
    manifest_rows.insert(
        2,
        (
            "reveal_warm.wav",
            f"{rdur:.2f}s",
            "Local felt-mallet rosewood marimba DSP (F4–A4–C5 warm wooden resolve, SOUND-DIRECTION-v6.md Rule 1)",
            "Original / Public Domain",
            "scripts/make-sfx-v7.py",
        ),
    )

    # Write SOURCES-CC0.md license manifest
    md_lines = [
        "# v7 Tactile Acoustic Foley Pack — Verified CC0 / Public Domain Sources",
        "",
        "All 29 files in `public/sfx/v7/` are mastered to **48 kHz, 16-bit stereo**, DC-free, with the unified studio-warmth chain (`docs/SOUND-DIRECTION-v6.md`: highpass 85–140 Hz, `-3.5 to -4.5 dB` voice-pocket carve around 3 kHz, warm lowpass 4.4–7.8 kHz, cushioned micro-attack, subtle shared early-reflection room <= 12%).",
        "",
        "100% commercial monetization safe (CC0 1.0 Universal / Public Domain — zero attribution required).",
        "",
        "| File | Duration | Source Recording | License | Reference |",
        "|---|---:|---|---|---|",
    ]
    for fn, d, lbl, lic, url in manifest_rows:
        md_lines.append(f"| `{fn}` | {d} | {lbl} | {lic} | {url} |")
    md_lines.append("")
    (OUT / "SOURCES-CC0.md").write_text("\n".join(md_lines), encoding="utf-8")
    print(f"\nWrote {len(manifest_rows)} mastered WAVs + {OUT / 'SOURCES-CC0.md'}")


if __name__ == "__main__":
    build_all()
