"""
Marigold — Fern-Style 3D Blender Documentary Animation (12 seconds @ 24fps, 1280x720)
Scene 1 (Frames 1..156): Moody dark-slate kitchen with warm tungsten pool light.
  An articulated smooth matte-porcelain Fern-style 3D human sits at a wooden table,
  arm physically reaching out to grab pills from two detailed bottles (Warfarin & Advil)
  beside a water glass as a dramatic crimson conflict halo blooms.
Scene 2 (Frames 157..288): Hard cut to a moody twilight-blue 3D Hospital Room.
  Fern-style figure resting in a 3D hospital bed beside a stainless steel IV stand
  and an animated glowing ECG heart-rate monitor with pulsing amber/crimson alert light.
"""
import bpy
import math
from pathlib import Path

OUT_DIR = Path(r"C:\Users\santi\.gemini\antigravity\scratch\medcheck\submission\blender_intro")
OUT_DIR.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.eevee.taa_render_samples = 12
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 288  # 12s @ 24fps

scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - High Contrast'

world = bpy.data.worlds.new("FernWorld")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
bg.inputs[0].default_value = (0.03, 0.045, 0.065, 1.0)
bg.inputs[1].default_value = 0.35


def mat(name, col, rough=0.35, metal=0.0, trans=0.0, emit=None, emit_s=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*col, 1.0)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if "Transmission Weight" in b.inputs:
        b.inputs["Transmission Weight"].default_value = trans
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
    if emit is not None and "Emission Color" in b.inputs:
        b.inputs["Emission Color"].default_value = (*emit, 1.0)
        b.inputs["Emission Strength"].default_value = emit_s
    return m


# Fern-style matte clay/porcelain & moody documentary materials
m_clay = mat("FernClay", (0.84, 0.80, 0.76), rough=0.45)
m_sweater = mat("Cardigan", (0.20, 0.24, 0.30), rough=0.78)
m_wood = mat("DarkWood", (0.16, 0.10, 0.065), rough=0.38, coat=0.25)
m_wall = mat("MoodyWall", (0.07, 0.09, 0.12), rough=0.82)
m_cap = mat("CapWhite", (0.96, 0.96, 0.98), rough=0.26)
m_gold = mat("WarfarinGold", (0.94, 0.68, 0.07), rough=0.32)
m_red = mat("AdvilRed", (0.76, 0.09, 0.22), rough=0.32)
m_glass = mat("ClearGlass", (0.92, 0.96, 1.0), rough=0.05, trans=0.88, coat=0.8)
m_pill_g = mat("PillGold", (0.98, 0.66, 0.05), rough=0.12, emit=(0.95, 0.55, 0.04), emit_s=0.6)
m_pill_r = mat("PillRed", (0.92, 0.08, 0.22), rough=0.12, emit=(0.95, 0.10, 0.24), emit_s=1.2)
m_hazard = mat("HazardGlow", (0.98, 0.10, 0.24), rough=0.2, emit=(1.0, 0.10, 0.24), emit_s=7.0)

# Hospital materials
m_sheet = mat("HospSheet", (0.86, 0.89, 0.93), rough=0.72)
m_metal = mat("Steel", (0.72, 0.76, 0.80), rough=0.22, metal=0.92)
m_mon_body = mat("MonBody", (0.11, 0.13, 0.16), rough=0.35)
m_mon_scr = mat("MonScreen", (0.02, 0.05, 0.07), rough=0.15)
m_ecg = mat("ECGGreen", (0.12, 0.95, 0.45), rough=0.2, emit=(0.12, 1.0, 0.48), emit_s=5.5)
m_ecg_warn = mat("ECGAmber", (1.0, 0.22, 0.18), rough=0.2, emit=(1.0, 0.18, 0.14), emit_s=8.0)


def add_light(name, ltype, loc, rot_deg, energy, color=(1, 1, 1), size=2.0, spot_deg=55):
    ld = bpy.data.lights.new(name, type=ltype)
    ld.energy = energy
    ld.color = color
    if ltype == 'AREA':
        ld.size = size
    elif ltype == 'SPOT':
        ld.spot_size = math.radians(spot_deg)
        ld.spot_blend = 0.45
    ob = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    return ob


# =========================================================================
# SCENE 1 (X = 0): FERN-STYLE GRANDPARENT AT KITCHEN TABLE REACHING FOR PILLS
# =========================================================================
# Room backdrop & floor
bpy.ops.mesh.primitive_plane_add(size=18, location=(0, 0, 0))
bpy.context.active_object.data.materials.append(m_wall)
bpy.ops.mesh.primitive_plane_add(size=18, location=(0, 3.8, 4), rotation=(math.radians(90), 0, 0))
bpy.context.active_object.data.materials.append(m_wall)

# Wooden kitchen table (top surface at z = 0.78)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.75))
tbl = bpy.context.active_object
tbl.scale = (2.4, 1.35, 0.06)
tbl.data.materials.append(m_wood)

# Fern-style smooth articulated 3D human seated behind table (y = 0.72)
def build_fern_human(x0, y0):
    root = bpy.data.objects.new("FernGrandparent", None)
    scene.collection.objects.link(root)
    root.location = (x0, y0, 0.0)

    # Torso (cardigan)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.23, depth=0.58, location=(0, 0, 1.02))
    torso = bpy.context.active_object
    torso.scale = (1.18, 0.78, 1.0)
    torso.data.materials.append(m_sweater)
    bpy.ops.object.shade_smooth()
    torso.parent = root

    # Shoulders capsule
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.24, location=(0, 0, 1.28))
    sh = bpy.context.active_object
    sh.scale = (1.35, 0.75, 0.55)
    sh.data.materials.append(m_sweater)
    bpy.ops.object.shade_smooth()
    sh.parent = root

    # Neck
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.068, depth=0.14, location=(0, -0.02, 1.42))
    neck = bpy.context.active_object
    neck.data.materials.append(m_clay)
    bpy.ops.object.shade_smooth()
    neck.parent = root

    # Smooth Faceless Fern-Style Head (tilts down toward bottles!)
    head_pivot = bpy.data.objects.new("HeadPivot", None)
    scene.collection.objects.link(head_pivot)
    head_pivot.location = (0, -0.03, 1.54)
    head_pivot.parent = root

    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, radius=0.15, location=(0, 0, 0.04))
    head = bpy.context.active_object
    head.scale = (0.88, 0.96, 1.12)
    head.data.materials.append(m_clay)
    bpy.ops.object.shade_smooth()
    head.parent = head_pivot

    # Subtle glasses rims (visual elder cue in Fern minimalist style)
    m_rim = mat("GlassesRim", (0.14, 0.11, 0.09), rough=0.25, metal=0.4)
    for gx in (-0.052, 0.052):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.036, minor_radius=0.005, location=(gx, -0.14, 0.04), rotation=(math.radians(90), 0, 0))
        gl = bpy.context.active_object
        gl.data.materials.append(m_rim)
        gl.parent = head_pivot

    # Left arm resting calmly on table
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.055, depth=0.42, location=(0.28, -0.22, 1.06), rotation=(math.radians(52), math.radians(-16), 0))
    l_arm = bpy.context.active_object
    l_arm.data.materials.append(m_sweater)
    bpy.ops.object.shade_smooth()
    l_arm.parent = root

    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.058, location=(0.22, -0.44, 0.83))
    l_hand = bpy.context.active_object
    l_hand.scale = (1.1, 1.35, 0.65)
    l_hand.data.materials.append(m_clay)
    bpy.ops.object.shade_smooth()
    l_hand.parent = root

    # Right arm (ANIMATED: reaches forward to pick up pills and brings them toward mouth!)
    r_shoulder = bpy.data.objects.new("RightShoulderPivot", None)
    scene.collection.objects.link(r_shoulder)
    r_shoulder.location = (-0.28, -0.04, 1.26)
    r_shoulder.parent = root

    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.056, depth=0.38, location=(0, -0.18, -0.16), rotation=(math.radians(48), 0, 0))
    r_upper = bpy.context.active_object
    r_upper.data.materials.append(m_sweater)
    bpy.ops.object.shade_smooth()
    r_upper.parent = r_shoulder

    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.048, depth=0.34, location=(0.06, -0.42, -0.32), rotation=(math.radians(80), 0, math.radians(-18)))
    r_fore = bpy.context.active_object
    r_fore.data.materials.append(m_sweater)
    bpy.ops.object.shade_smooth()
    r_fore.parent = r_shoulder

    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.056, location=(0.14, -0.58, -0.35))
    r_hand = bpy.context.active_object
    r_hand.scale = (1.05, 1.3, 0.68)
    r_hand.data.materials.append(m_clay)
    bpy.ops.object.shade_smooth()
    r_hand.parent = r_shoulder

    # Glowing pill held in right hand!
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.022, location=(0.15, -0.63, -0.35))
    held_pill = bpy.context.active_object
    held_pill.scale = (1.6, 0.85, 0.85)
    held_pill.data.materials.append(m_pill_r)
    held_pill.parent = r_shoulder

    return root, head_pivot, r_shoulder


human, head_piv, r_sh = build_fern_human(0.0, 0.72)

# Animate Fern human reaching for bottles -> lifting pills toward mouth!
head_piv.rotation_euler = (math.radians(-18), 0, math.radians(6))
head_piv.keyframe_insert(data_path="rotation_euler", frame=1)
head_piv.rotation_euler = (math.radians(-24), 0, math.radians(-5))
head_piv.keyframe_insert(data_path="rotation_euler", frame=72)
head_piv.rotation_euler = (math.radians(-8), 0, 0)
head_piv.keyframe_insert(data_path="rotation_euler", frame=145)

r_sh.rotation_euler = (math.radians(-12), 0, math.radians(-8))
r_sh.keyframe_insert(data_path="rotation_euler", frame=1)
r_sh.rotation_euler = (math.radians(-22), 0, math.radians(4))  # reaches down to bottles
r_sh.keyframe_insert(data_path="rotation_euler", frame=65)
r_sh.rotation_euler = (math.radians(32), 0, math.radians(16))  # lifts pill toward mouth!
r_sh.keyframe_insert(data_path="rotation_euler", frame=142)

# Two detailed 3D medicine bottles + water glass on wooden table (z = 0.78)
def mini_bottle(name, x, y, body_mat):
    g = bpy.data.objects.new(name, None)
    scene.collection.objects.link(g)
    g.location = (x, y, 0.78)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.075, depth=0.19, location=(0, 0, 0.095))
    b = bpy.context.active_object
    b.data.materials.append(body_mat)
    bpy.ops.object.shade_smooth()
    b.parent = g
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.072, depth=0.05, location=(0, 0, 0.21))
    c = bpy.context.active_object
    c.data.materials.append(m_cap)
    bpy.ops.object.shade_smooth()
    c.parent = g
    return g

mini_bottle("TableWarfarin", -0.16, 0.05, m_gold)
mini_bottle("TableAdvil", 0.08, 0.02, m_red)

# Water glass
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.058, depth=0.17, location=(0.36, 0.06, 0.865))
wg = bpy.context.active_object
wg.data.materials.append(m_glass)
bpy.ops.object.shade_smooth()

# Animated glowing crimson warning arc connecting the two table bottles!
cd = bpy.data.curves.new("TableHazard", type='CURVE')
cd.dimensions = '3D'
cd.bevel_depth = 0.012
sp = cd.splines.new('BEZIER')
sp.bezier_points.add(2)
for i, co in enumerate([(-0.16, 0.05, 0.96), (-0.04, 0.03, 1.18), (0.08, 0.02, 0.96)]):
    bp = sp.bezier_points[i]
    bp.co = co
    bp.handle_left_type = 'AUTO'
    bp.handle_right_type = 'AUTO'
t_arc = bpy.data.objects.new("TableHazardObj", cd)
scene.collection.objects.link(t_arc)
t_arc.data.materials.append(m_hazard)
t_arc.scale = (0.001, 0.001, 0.001)
t_arc.keyframe_insert(data_path="scale", frame=1)
t_arc.keyframe_insert(data_path="scale", frame=55)
t_arc.scale = (1.0, 1.0, 1.0)
t_arc.keyframe_insert(data_path="scale", frame=85)
t_arc.keyframe_insert(data_path="scale", frame=156)

# Warm moody Fern spotlight over kitchen table + cool rim light
add_light("KitchenSpot", 'SPOT', (0.2, -0.6, 3.1), (18, 0, 0), 420, (1.0, 0.86, 0.66), spot_deg=48)
add_light("KitchenRim", 'AREA', (-2.4, 2.2, 2.1), (-50, 0, -45), 110, (0.45, 0.68, 0.95), size=2.2)


# =========================================================================
# SCENE 2 (X = 20): FERN-STYLE TWILIGHT 3D HOSPITAL ROOM + LIVE ECG MONITOR
# =========================================================================
HX = 20.0
bpy.ops.mesh.primitive_plane_add(size=18, location=(HX, 0, 0))
bpy.context.active_object.data.materials.append(m_wall)
bpy.ops.mesh.primitive_plane_add(size=18, location=(HX, 3.5, 4), rotation=(math.radians(90), 0, 0))
bpy.context.active_object.data.materials.append(m_wall)

# Hospital bed frame + mattress + blanket + pillow
bpy.ops.mesh.primitive_cube_add(size=1, location=(HX, 0.2, 0.52))
bed = bpy.context.active_object
bed.scale = (2.3, 1.12, 0.26)
bed.data.materials.append(m_sheet)

bpy.ops.mesh.primitive_cube_add(size=1, location=(HX - 1.15, 0.2, 0.72))
hb = bpy.context.active_object
hb.scale = (0.08, 1.16, 0.85)
hb.data.materials.append(m_metal)

bpy.ops.mesh.primitive_cube_add(size=1, location=(HX - 0.82, 0.2, 0.72))
pil = bpy.context.active_object
pil.scale = (0.42, 0.76, 0.14)
pil.data.materials.append(m_sheet)

# Fern-style figure resting peacefully in hospital bed
bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=0.145, location=(HX - 0.78, 0.2, 0.86))
h_head = bpy.context.active_object
h_head.scale = (1.05, 0.9, 0.85)
h_head.data.materials.append(m_clay)
bpy.ops.object.shade_smooth()

bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.22, depth=1.35, location=(HX + 0.08, 0.2, 0.72), rotation=(0, math.radians(90), 0))
h_body = bpy.context.active_object
h_body.scale = (0.75, 1.25, 1.0)
h_body.data.materials.append(m_sheet)
bpy.ops.object.shade_smooth()

# Stainless steel IV pole + translucent IV bag
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.022, depth=2.1, location=(HX + 1.25, -0.52, 1.05))
bpy.context.active_object.data.materials.append(m_metal)
bpy.ops.mesh.primitive_cube_add(size=1, location=(HX + 1.16, -0.52, 1.82))
iv = bpy.context.active_object
iv.scale = (0.12, 0.06, 0.24)
iv.data.materials.append(m_glass)

# Bedside Vital-Signs Monitor + Animated Glowing ECG Pulse Line!
bpy.ops.mesh.primitive_cube_add(size=1, location=(HX - 0.95, 1.15, 1.38), rotation=(0, 0, math.radians(-18)))
mon = bpy.context.active_object
mon.scale = (0.64, 0.18, 0.46)
mon.data.materials.append(m_mon_body)

bpy.ops.mesh.primitive_cube_add(size=1, location=(HX - 0.92, 1.05, 1.38), rotation=(0, 0, math.radians(-18)))
scr = bpy.context.active_object
scr.scale = (0.54, 0.02, 0.36)
scr.data.materials.append(m_mon_scr)

# Glowing ECG waveform curve across monitor screen
ecg_c = bpy.data.curves.new("ECGLine", type='CURVE')
ecg_c.dimensions = '3D'
ecg_c.bevel_depth = 0.008
esp = ecg_c.splines.new('POLY')
ecg_pts = [
    (-0.24, 0.0), (-0.15, 0.0), (-0.12, 0.04), (-0.09, -0.02),
    (-0.06, 0.11), (-0.03, -0.05), (0.0, 0.0), (0.08, 0.0),
    (0.11, 0.03), (0.14, -0.02), (0.17, 0.10), (0.20, -0.04), (0.24, 0.0),
]
esp.points.add(len(ecg_pts) - 1)
for i, (ex, ez) in enumerate(ecg_pts):
    esp.points[i].co = (ex, 0.0, ez, 1.0)
ecg_obj = bpy.data.objects.new("ECGObj", ecg_c)
scene.collection.objects.link(ecg_obj)
ecg_obj.location = (HX - 0.91, 1.03, 1.40)
ecg_obj.rotation_euler = (0, 0, math.radians(-18))
ecg_obj.data.materials.append(m_ecg)

# Pulsing crimson alert LED on monitor (blinks in Scene 2!)
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.028, location=(HX - 0.72, 1.06, 1.54))
led = bpy.context.active_object
led.data.materials.append(m_ecg_warn)
for f in range(157, 289, 18):
    led.scale = (1.35, 1.35, 1.35)
    led.keyframe_insert(data_path="scale", frame=f)
    led.scale = (0.4, 0.4, 0.4)
    led.keyframe_insert(data_path="scale", frame=f + 9)

# Cool twilight hospital blue lighting + subtle amber alert rim
add_light("HospBlue", 'AREA', (HX - 1.5, -2.5, 2.8), (55, 0, -25), 260, (0.42, 0.68, 1.0), size=3.2)
add_light("HospAmber", 'AREA', (HX + 1.8, 0.5, 2.2), (62, 0, 55), 85, (1.0, 0.52, 0.32), size=1.8)


# =========================================================================
# CINEMATIC CAMERA (HARD CUT AT FRAME 157 FROM KITCHEN TO HOSPITAL ROOM!)
# =========================================================================
cam_data = bpy.data.cameras.new("FernCam")
cam_data.lens = 42
cam = bpy.data.objects.new("FernCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

tgt = bpy.data.objects.new("FernTarget", None)
scene.collection.objects.link(tgt)
tr = cam.constraints.new(type='TRACK_TO')
tr.target = tgt
tr.track_axis = 'TRACK_NEGATIVE_Z'
tr.up_axis = 'UP_Y'

# Scene 1 camera (Frames 1..156): slow dramatic dolly-in on kitchen table & reaching arm
tgt.location = (0.0, 0.35, 1.12)
tgt.keyframe_insert(data_path="location", frame=1)
tgt.location = (-0.04, 0.12, 1.05)
tgt.keyframe_insert(data_path="location", frame=156)

cam.location = (-1.15, -1.75, 1.62)
cam.keyframe_insert(data_path="location", frame=1)
cam.location = (0.52, -1.35, 1.42)
cam.keyframe_insert(data_path="location", frame=156)

# Scene 2 camera (Frames 157..288): hard cut to twilight hospital room dolly!
tgt.location = (HX - 0.35, 0.42, 1.02)
tgt.keyframe_insert(data_path="location", frame=157)
tgt.location = (HX - 0.55, 0.58, 1.14)
tgt.keyframe_insert(data_path="location", frame=288)

cam.location = (HX + 1.45, -2.35, 1.55)
cam.keyframe_insert(data_path="location", frame=157)
cam.location = (HX - 0.15, -2.05, 1.48)
cam.keyframe_insert(data_path="location", frame=288)

# Ensure instant step interpolation across the Scene 1 -> Scene 2 cut (frame 156 -> 157)
for obj in (cam, tgt):
    if obj.animation_data and obj.animation_data.action:
        for layer in obj.animation_data.action.layers:
            for strip in layer.strips:
                for cb in strip.channelbags:
                    for fc in cb.fcurves:
                        for kp in fc.keyframe_points:
                            if int(kp.co.x) == 156:
                                kp.interpolation = 'CONSTANT'

scene.render.image_settings.media_type = 'VIDEO'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'MEDIUM'
scene.render.filepath = str(OUT_DIR / "marigold_fern_story.mp4")

bpy.ops.render.render(animation=True)
print("Rendered 12s Fern-Style 3D Human Story Animation:", scene.render.filepath)
