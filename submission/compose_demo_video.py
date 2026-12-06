r"""
Marigold — Clean Final 70-Second Narrated HD Demo Video (Zero Uncanny Hands, Zero Pink Strings)
Act 1 (0:00-0:12): Cinematic Pixar-style 3D Grandparent Kitchen Scene -> Twilight Hospital ER Scene (smooth Ken Burns motion)
Act 2 (0:12-0:20): Real FDA Advil Packaging Scan with Gemini 3.5 Flash-Lite
Act 3 (0:20-1:10): Full Live Marigold Walkthrough (Interaction Map, Plain-Language Counselor, Eliquis Search, Daily Schedule, Doctor Note, EN/ES/中文)
Audio: Deep calm male documentary voiceover (Gemini TTS Charon, 68.9s) over subtle ducked stereo ambient pad.
Captions: Crisp white single-line text lifted safely above YouTube/player scrub bars (y=0.13).
"""
import bpy
import math
import struct
import wave
from pathlib import Path

SUB = Path(r"C:\Users\santi\.gemini\antigravity\scratch\medcheck\submission")
FRAMES = SUB / "frames"
VO_PCM = SUB / "vo_raw.pcm"
VO_WAV = SUB / "marigold_voiceover.wav"
AUDIO_WAV = SUB / "marigold_score.wav"
OUT_MP4 = SUB / "Marigold_Demo_Final.mp4"

FPS = 24


def build_voiceover_wav():
    raw = VO_PCM.read_bytes()
    with wave.open(str(VO_WAV), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(24000)
        wf.writeframes(raw)
    return len(raw) / (24000.0 * 2.0)


def generate_ducked_score(wav_path, duration_sec=71.0, sample_rate=44100):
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
            val_l = sum(math.sin(2.0 * math.pi * (f * 0.999) * t) for f in freqs) * 0.052
            val_r = sum(math.sin(2.0 * math.pi * (f * 1.001) * t) for f in freqs) * 0.052
            l = max(-0.4, min(0.4, val_l * (0.55 + 0.45 * env) * fade))
            r = max(-0.4, min(0.4, val_r * (0.55 + 0.45 * env) * fade))
            buf += struct.pack("<hh", int(l * 32767), int(r * 32767))
        wf.writeframes(buf)


vo_sec = build_voiceover_wav()
total_sec = max(70.0, vo_sec + 1.6)
generate_ducked_score(AUDIO_WAV, total_sec + 1.0)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.sequence_editor_create()
seq = scene.sequence_editor

scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start = 1

# Audio: subtle ducked ambient pad + crystal-clear deep male narrator (Charon)
snd_bg = seq.strips.new_sound("AmbientPad", str(AUDIO_WAV), channel=1, frame_start=1)
snd_bg.volume = 0.22
snd_vo = seq.strips.new_sound("HumanNarrator", str(VO_WAV), channel=2, frame_start=12)
snd_vo.volume = 1.0


def add_caption(name, text, start_f, dur_f, channel=7):
    # Clean crisp dark lower-third band lifted safely above YouTube/browser player controls
    bar = seq.strips.new_effect(f"{name}_bg", type='COLOR', channel=channel - 1, frame_start=start_f, length=dur_f)
    bar.color = (0.05, 0.07, 0.10)
    bar.blend_type = 'ALPHA_OVER'
    bar.blend_alpha = 0.86
    bar.transform.scale_y = 0.115
    bar.transform.offset_y = -268

    txt = seq.strips.new_effect(name, type='TEXT', channel=channel, frame_start=start_f, length=dur_f)
    txt.text = text
    txt.font_size = 26
    txt.color = (1.0, 1.0, 1.0, 1.0)
    txt.location = (0.5, 0.128)
    txt.alignment_x = 'CENTER'
    txt.use_shadow = True
    txt.blend_type = 'ALPHA_OVER'


# Clean 9-scene visual arc synced seamlessly to the 68.9s Charon documentary voiceover
timeline = [
    ("story1_grandparent.jpg", 180, "Millions of older adults mix prescriptions and store-bought pills every morning."),
    ("story2_hospital.jpg", 168, "One wrong pairing, like Warfarin and Advil, can cause severe bleeding and an ER visit."),
    ("shot7_real_scan.png", 216, "Meet Marigold — snap any real bottle photo to read it and verify it safely."),
    ("shot1_hero.png", 204, "Within seconds, Marigold maps every conflict, warning sign, and safe next step."),
    ("shot2_gemini35.png", 192, "Get a calm plain-language family summary and questions for your pharmacist."),
    ("shot5_tier2_eliquis.png", 192, "Search over 20,000 U.S. FDA medications, like Eliquis, and catch live label warnings."),
    ("shot3_schedule.png", 192, "Build a daily fridge schedule that spaces conflicting pills 4+ hours apart."),
    ("shot4_doctor_note.png", 180, "Print or copy a clean Doctor Summary to bring straight to your next visit."),
    ("shot6_zh_a11y.png", 216, "Built for every family in English, Spanish, and Chinese — with large text and high contrast."),
]

cursor = 1
prev_strip = None
for idx, (fname, dur, caption) in enumerate(timeline):
    start = cursor - (12 if idx > 0 else 0)
    chan = 3 if (idx % 2 == 0) else 4
    fpath = FRAMES / fname
    strip = seq.strips.new_image(f"Slide_{idx}", str(fpath), channel=chan, frame_start=start)
    strip.frame_final_duration = dur
    strip.blend_type = 'ALPHA_OVER'
    # Gentle smooth Ken Burns zoom
    strip.transform.scale_x = 1.0
    strip.transform.scale_y = 1.0
    strip.transform.keyframe_insert(data_path="scale_x", frame=start)
    strip.transform.keyframe_insert(data_path="scale_y", frame=start)
    zoom = 1.06 if idx < 2 else 1.035
    strip.transform.scale_x = zoom
    strip.transform.scale_y = zoom
    strip.transform.keyframe_insert(data_path="scale_x", frame=start + dur)
    strip.transform.keyframe_insert(data_path="scale_y", frame=start + dur)

    if prev_strip is not None:
        seq.strips.new_effect(f"XF_{idx}", type='CROSS', channel=5, frame_start=start, length=12, input1=prev_strip, input2=strip)
    add_caption(f"Cap_{idx}", caption, start + 8, dur - 16, channel=7)
    prev_strip = strip
    cursor = start + dur

scene.frame_end = max(cursor, int((vo_sec + 1.5) * FPS))

scene.render.image_settings.media_type = 'VIDEO'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'MEDIUM'
scene.render.ffmpeg.audio_codec = 'AAC'
scene.render.ffmpeg.audio_bitrate = 192
scene.render.filepath = str(OUT_MP4)

bpy.ops.render.render(animation=True)
print(f"Rendered {scene.frame_end / FPS:.1f}s Clean Final Narrated HD Video: {OUT_MP4}")
