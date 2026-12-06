r"""
Marigold — 64-Second HD Demo Video Compositor (Blender 5.2 VSE + Synthesized Ambient Stereo Audio)
Combines:
  - 12s detailed 3D Blender problem animation (marigold_3d_intro.mp4)
  - 7 live 1280x800 app screenshots (including real FDA Advil bottle scan with Gemini 3.5 Flash-Lite)
  - Crisp lower-third captions rendered via Blender Text strips
  - Warm, calm stereo ambient synth pad + gentle clinical chime WAV track
Output: C:\Users\santi\.gemini\antigravity\scratch\medcheck\submission\Marigold_Demo_68s.mp4
"""
import bpy
import math
import struct
import wave
from pathlib import Path

SUB = Path(r"C:\Users\santi\.gemini\antigravity\scratch\medcheck\submission")
FRAMES = SUB / "frames"
INTRO_MP4 = SUB / "blender_intro" / "marigold_3d_intro.mp4"
OUT_MP4 = SUB / "Marigold_Demo_64s.mp4"
AUDIO_WAV = SUB / "marigold_score.wav"

FPS = 24


def generate_ambient_score(wav_path, duration_sec=68.5, sample_rate=44100):
    """Generate a calm, warm stereo ambient chord progression (C maj9 -> F maj7 -> Am7 -> G6) with soft bell chimes."""
    n_samples = int(duration_sec * sample_rate)
    chords = [
        [261.63, 329.63, 392.00, 493.88],  # Cmaj7
        [220.00, 261.63, 329.63, 392.00],  # Am7
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [196.00, 246.94, 293.66, 392.00],  # G6
    ]
    with wave.open(str(wav_path), "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        buf = bytearray()
        for i in range(n_samples):
            t = i / sample_rate
            chord_idx = int(t // 8.0) % len(chords)
            local_t = t % 8.0
            # Smooth chord envelope
            env = min(1.0, local_t / 0.8) * min(1.0, (8.0 - local_t) / 0.8)
            # Global fade-in / fade-out
            fade = min(1.0, t / 1.5) * min(1.0, max(0.0, (duration_sec - t) / 2.2))
            freqs = chords[chord_idx]
            val_l = 0.0
            val_r = 0.0
            for k, f in enumerate(freqs):
                # Subtle stereo detune for lush pad warmth
                s_l = math.sin(2.0 * math.pi * (f * 0.999) * t) * 0.14
                s_r = math.sin(2.0 * math.pi * (f * 1.001) * t) * 0.14
                val_l += s_l
                val_r += s_r
            # Gentle bell chime on each 8s scene transition
            chime_env = math.exp(-local_t * 3.2) * 0.16
            chime = math.sin(2.0 * math.pi * (freqs[-1] * 2.0) * t) * chime_env
            l = max(-0.9, min(0.9, (val_l * (0.55 + 0.45 * env) + chime) * fade * 0.65))
            r = max(-0.9, min(0.9, (val_r * (0.55 + 0.45 * env) + chime * 0.9) * fade * 0.65))
            buf += struct.pack("<hh", int(l * 32767), int(r * 32767))
        wf.writeframes(buf)


generate_ambient_score(AUDIO_WAV, 68.5)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.sequence_editor_create()
seq = scene.sequence_editor

scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start = 1

# 1. Audio Track (Channel 1)
seq.strips.new_sound("Score", str(AUDIO_WAV), channel=1, frame_start=1)

# 2. Act 1: 12-Second Detailed 3D Blender Problem Intro (Frames 1..360)
cursor = 1
if INTRO_MP4.exists():
    intro = seq.strips.new_movie("Intro3D", str(INTRO_MP4), channel=2, frame_start=cursor)
    intro_len = int(intro.frame_final_duration)
else:
    intro_len = 360

def add_caption(name, text, start_f, dur_f, channel=5, y_pos=0.075, size=28):
    # Subtle dark translucent lower-third bar
    bar = seq.strips.new_effect(f"{name}_bg", type='COLOR', channel=channel - 1, frame_start=start_f, length=dur_f)
    bar.color = (0.06, 0.08, 0.11)
    bar.blend_type = 'ALPHA_OVER'
    bar.blend_alpha = 0.82
    bar.transform.scale_y = 0.13
    bar.transform.offset_y = -312

    txt = seq.strips.new_effect(name, type='TEXT', channel=channel, frame_start=start_f, length=dur_f)
    txt.text = text
    txt.font_size = size
    txt.color = (1.0, 1.0, 1.0, 1.0)
    txt.location = (0.5, y_pos)
    txt.alignment_x = 'CENTER'
    txt.use_shadow = True
    txt.blend_type = 'ALPHA_OVER'

add_caption("Cap0A", "Every day, families mix prescriptions & OTC bottles without seeing hidden bleeding risks.", 8, 92)
add_caption("Cap0B", "Marigold catches dangerous drug interactions in seconds — backed by live U.S. FDA labels.", 104, 86)

cursor += intro_len

# 3. Act 2: Live App Walkthrough Slides (7 real screenshots, 8s = 240 frames each, 15f crossfade)
slides = [
    ("shot1_hero.png", "Live Interaction Map + Drugs.com-style clinical report: Warfarin + Ibuprofen + Aspirin"),
    ("shot7_real_scan.png", "Real FDA Advil photo scanned live by Gemini 3.5 Flash-Lite & verified against our database"),
    ("shot2_gemini35.png", "Grounded Gemini 3.5 Caregiver Counselor: 6th-grade summary, safe steps & pharmacist questions"),
    ("shot5_tier2_eliquis.png", "Tier 2 Universal U.S. FDA Lookup (20,000+ drugs): Eliquis + Ibuprofen flags live FDA warning"),
    ("shot3_schedule.png", "24-Hour Circadian Daily Schedule: automatic 4+ hour safe spacing for Levothyroxine & Calcium"),
    ("shot4_doctor_note.png", "Printable Doctor & Pharmacist Summary: OpenFDA Verified table + checkable visit questions"),
    ("shot6_zh_a11y.png", "Full EN / ES / 中文 + A+ Senior Text + 1.00 sensitivity / 1.00 specificity (python eval/run_eval.py)"),
]

prev_strip = None
chan_toggle = 2
for idx, (fname, caption) in enumerate(slides):
    fpath = FRAMES / fname
    if not fpath.exists():
        continue
    dur = 204  # 8.5 seconds @ 24fps (total ~65s!)
    start = cursor - (12 if idx > 0 else 0)
    chan = 2 if (idx % 2 == 0) else 3
    img = seq.strips.new_image(f"Slide_{idx}", str(fpath), channel=chan, frame_start=start)
    img.frame_final_duration = dur
    img.blend_type = 'ALPHA_OVER'
    # Gentle smooth Ken Burns zoom (1.00 -> 1.035)
    img.transform.scale_x = 1.0
    img.transform.scale_y = 1.0
    img.transform.keyframe_insert(data_path="scale_x", frame=start)
    img.transform.keyframe_insert(data_path="scale_y", frame=start)
    img.transform.scale_x = 1.035
    img.transform.scale_y = 1.035
    img.transform.keyframe_insert(data_path="scale_x", frame=start + dur)
    img.transform.keyframe_insert(data_path="scale_y", frame=start + dur)

    if prev_strip is not None:
        xf = seq.strips.new_effect(f"XF_{idx}", type='CROSS', channel=4, frame_start=start, length=12, input1=prev_strip, input2=img)
    add_caption(f"Cap_{idx}", caption, start + 8, dur - 18, channel=6)
    prev_strip = img
    cursor = start + dur

scene.frame_end = cursor

# Output MP4 H.264 + AAC Stereo
scene.render.image_settings.media_type = 'VIDEO'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'MEDIUM'
scene.render.ffmpeg.audio_codec = 'AAC'
scene.render.ffmpeg.audio_bitrate = 192
scene.render.filepath = str(OUT_MP4)

bpy.ops.render.render(animation=True)
print(f"Rendered {scene.frame_end / FPS:.1f}s HD Demo Video: {OUT_MP4}")
