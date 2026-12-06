r"""
Marigold — 69-Second Story-Driven HD Demo Video with Studio Human Voiceover (Gemini TTS)
Combines:
  - Act 1: Pixar-style Grandparent kitchen scene + Twilight Hospital ER scene + 8s detailed 3D Blender bottle animation
  - Act 2: Real FDA Advil packaging scan with Gemini 3.5 Flash-Lite
  - Act 3: Full live Marigold walkthrough (Interaction Map, Plain-Language Counselor, Eliquis search, Daily Schedule, Doctor Note, EN/ES/中文)
  - Audio: Studio human narrator voiceover (Gemini TTS Aoede) mixed cleanly over a subtle ducked stereo ambient pad
Output: C:\Users\santi\.gemini\antigravity\scratch\medcheck\submission\Marigold_Demo_Narrated.mp4
"""
import bpy
import math
import struct
import wave
from pathlib import Path

SUB = Path(r"C:\Users\santi\.gemini\antigravity\scratch\medcheck\submission")
FRAMES = SUB / "frames"
INTRO_MP4 = SUB / "blender_intro" / "marigold_3d_intro.mp4"
VO_PCM = SUB / "vo_raw.pcm"
VO_WAV = SUB / "marigold_voiceover.wav"
AUDIO_WAV = SUB / "marigold_score.wav"
OUT_MP4 = SUB / "Marigold_Demo_Narrated.mp4"

FPS = 24


def build_voiceover_wav():
    raw = VO_PCM.read_bytes()
    with wave.open(str(VO_WAV), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(24000)
        wf.writeframes(raw)
    return len(raw) / (24000.0 * 2.0)


def generate_ducked_score(wav_path, duration_sec=70.0, sample_rate=44100):
    """Subtle, warm stereo ambient chord bed ducked gently under human narration."""
    n_samples = int(duration_sec * sample_rate)
    chords = [
        [261.63, 329.63, 392.00, 493.88],
        [220.00, 261.63, 329.63, 392.00],
        [174.61, 220.00, 261.63, 329.63],
        [196.00, 246.94, 293.66, 392.00],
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
            env = min(1.0, local_t / 0.9) * min(1.0, (8.0 - local_t) / 0.9)
            fade = min(1.0, t / 1.5) * min(1.0, max(0.0, (duration_sec - t) / 2.5))
            freqs = chords[chord_idx]
            val_l = sum(math.sin(2.0 * math.pi * (f * 0.999) * t) for f in freqs) * 0.055
            val_r = sum(math.sin(2.0 * math.pi * (f * 1.001) * t) for f in freqs) * 0.055
            l = max(-0.4, min(0.4, val_l * (0.55 + 0.45 * env) * fade))
            r = max(-0.4, min(0.4, val_r * (0.55 + 0.45 * env) * fade))
            buf += struct.pack("<hh", int(l * 32767), int(r * 32767))
        wf.writeframes(buf)


vo_sec = build_voiceover_wav()
total_sec = max(68.5, vo_sec + 1.8)
generate_ducked_score(AUDIO_WAV, total_sec + 1.0)
print(f"Voiceover duration: {vo_sec:.2f}s | Target video: {total_sec:.2f}s")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.sequence_editor_create()
seq = scene.sequence_editor

scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start = 1

# Audio tracks: Channel 1 = subtle ducked ambient pad, Channel 2 = crystal-clear studio narrator
snd_bg = seq.strips.new_sound("AmbientPad", str(AUDIO_WAV), channel=1, frame_start=1)
snd_bg.volume = 0.24
snd_vo = seq.strips.new_sound("HumanNarrator", str(VO_WAV), channel=2, frame_start=12)
snd_vo.volume = 1.0


def add_caption(name, text, start_f, dur_f, channel=7):
    bar = seq.strips.new_effect(f"{name}_bg", type='COLOR', channel=channel - 1, frame_start=start_f, length=dur_f)
    bar.color = (0.05, 0.07, 0.10)
    bar.blend_type = 'ALPHA_OVER'
    bar.blend_alpha = 0.78
    bar.transform.scale_y = 0.12
    bar.transform.offset_y = -316

    txt = seq.strips.new_effect(name, type='TEXT', channel=channel, frame_start=start_f, length=dur_f)
    txt.text = text
    txt.font_size = 27
    txt.color = (1.0, 1.0, 1.0, 1.0)
    txt.location = (0.5, 0.068)
    txt.alignment_x = 'CENTER'
    txt.use_shadow = True
    txt.blend_type = 'ALPHA_OVER'


# Storyboard sequence synced cleanly to the 66.7s human narration
timeline = [
    ("img", "story1_grandparent.jpg", 144, "Millions of older adults mix prescriptions and store-bought pills at the kitchen table."),
    ("img", "story2_hospital.jpg", 144, "One wrong pairing, like Warfarin and Advil, can cause severe bleeding and an ER visit."),
    ("mov", str(INTRO_MP4), 192, "What if we could stop that before a single pill is swallowed? Meet Marigold."),
    ("img", "shot7_real_scan.png", 192, "Snap a photo of any bottle — Marigold reads it and refuses to guess if unsure."),
    ("img", "shot1_hero.png", 180, "Marigold maps every conflict clearly, with warning signs and safe next steps."),
    ("img", "shot2_gemini35.png", 168, "Get a calm plain-language family summary and questions for your pharmacist."),
    ("img", "shot5_tier2_eliquis.png", 168, "Search over 20,000 U.S. FDA medications, like Eliquis, and catch live label warnings."),
    ("img", "shot3_schedule.png", 156, "Build a daily fridge schedule that spaces conflicting pills 4+ hours apart."),
    ("img", "shot4_doctor_note.png", 144, "Print or copy a clean Doctor Summary to bring straight to your next visit."),
    ("img", "shot6_zh_a11y.png", 168, "Built for every family in English, Spanish, and Chinese — with large text and high contrast."),
]

cursor = 1
prev_strip = None
for idx, (kind, src, dur, caption) in enumerate(timeline):
    start = cursor - (12 if idx > 0 else 0)
    chan = 3 if (idx % 2 == 0) else 4
    if kind == "mov":
        strip = seq.strips.new_movie(f"Clip_{idx}", src, channel=chan, frame_start=start)
        actual_dur = min(dur, int(strip.frame_final_duration))
        strip.frame_final_duration = actual_dur
    else:
        fpath = FRAMES / src
        strip = seq.strips.new_image(f"Slide_{idx}", str(fpath), channel=chan, frame_start=start)
        actual_dur = dur
        strip.frame_final_duration = actual_dur
        # Smooth Ken Burns motion
        strip.transform.scale_x = 1.0
        strip.transform.scale_y = 1.0
        strip.transform.keyframe_insert(data_path="scale_x", frame=start)
        strip.transform.keyframe_insert(data_path="scale_y", frame=start)
        zoom = 1.06 if idx < 2 else 1.035
        strip.transform.scale_x = zoom
        strip.transform.scale_y = zoom
        strip.transform.keyframe_insert(data_path="scale_x", frame=start + actual_dur)
        strip.transform.keyframe_insert(data_path="scale_y", frame=start + actual_dur)

    strip.blend_type = 'ALPHA_OVER'
    if prev_strip is not None:
        seq.strips.new_effect(f"XF_{idx}", type='CROSS', channel=5, frame_start=start, length=12, input1=prev_strip, input2=strip)
    add_caption(f"Cap_{idx}", caption, start + 8, actual_dur - 16, channel=7)
    prev_strip = strip
    cursor = start + actual_dur

scene.frame_end = max(cursor, int((vo_sec + 1.5) * FPS))

scene.render.image_settings.media_type = 'VIDEO'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'MEDIUM'
scene.render.ffmpeg.audio_codec = 'AAC'
scene.render.ffmpeg.audio_bitrate = 192
scene.render.filepath = str(OUT_MP4)

bpy.ops.render.render(animation=True)
print(f"Rendered {scene.frame_end / FPS:.1f}s Story-Driven Narrated HD Video: {OUT_MP4}")
