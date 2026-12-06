"""
Marigold — True Fern-Style 3D Blender Documentary Animation using Rigged Anatomical Human (Xbot.glb)
Uses official MIT-licensed Mixamo-rigged Xbot.glb from mrdoob/three.js with matte-porcelain Fern shader.
Supports --preview flag to render 2 inspection PNGs (frame 75 kitchen, frame 210 hospital) in ~8 seconds.
"""
import bpy
import math
import sys
from pathlib import Path

PREVIEW_ONLY = "--preview" in sys.argv
OUT_DIR = Path(r"C:\Users\santi\.gemini\antigravity\scratch\medcheck\submission\blender_intro")
OUT_DIR.mkdir(parents=True, exist_ok=True)
XBOT_PATH = Path(r"C:\Users\santi\.gemini\antigravity\scratch\medcheck\submission\assets_3d\Xbot.glb")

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
bg.inputs[0].default_value = (0.035, 0.05, 0.075, 1.0)
bg.inputs[1].default_value = 0.42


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


# Fern documentary matte clay/porcelain + moody studio palette
m_fern_body = mat("FernPorcelain", (0.86, 0.84, 0.80), rough=0.42, coat=0.12)
m_fern_joint = mat("FernJoint", (0.28, 0.32, 0.38), rough=0.48)
m_wood = mat("DarkWood", (0.16, 0.10, 0.065), rough=0.36, coat=0.25)
m_wall = mat("MoodyWall", (0.07, 0.095, 0.13), rough=0.82)
m_cap = mat("CapWhite", (0.96, 0.96, 0.98), rough=0.26)
m_gold = mat("WarfarinGold", (0.94, 0.68, 0.07), rough=0.30)
m_red = mat("AdvilRed", (0.78, 0.09, 0.22), rough=0.30)
m_glass = mat("ClearGlass", (0.92, 0.96, 1.0), rough=0.05, trans=0.88, coat=0.8)
m_hazard = mat("HazardGlow", (0.98, 0.10, 0.24), rough=0.2, emit=(1.0, 0.10, 0.24), emit_s=7.0)

m_sheet = mat("HospSheet", (0.86, 0.89, 0.93), rough=0.72)
m_metal = mat("Steel", (0.74, 0.78, 0.82), rough=0.22, metal=0.92)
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


def import_fern_xbot(loc, rot_euler_deg=None):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(XBOT_PATH))
    added = [o for o in bpy.data.objects if o not in before]
    arm = [o for o in added if o.type == 'ARMATURE'][0]
    arm.animation_data_clear()
    arm.location = loc
    if rot_euler_deg is not None:
        arm.rotation_mode = 'XYZ'
        arm.rotation_euler = tuple(math.radians(a) for a in rot_euler_deg)

    for o in added:
        if o.type == 'MESH':
            for idx, slot in enumerate(o.material_slots):
                if 'Joint' in (slot.material.name if slot.material else ''):
                    o.material_slots[idx].material = m_fern_joint
                else:
                    o.material_slots[idx].material = m_fern_body
    return arm


def pose_bone(arm, bone_name, rx=0, ry=0, rz=0, frame=None):
    pb = arm.pose.bones.get(bone_name)
    if not pb:
        return
    pb.rotation_mode = 'XYZ'
    pb.rotation_euler = (math.radians(rx), math.radians(ry), math.radians(rz))
    if frame is not None:
        pb.keyframe_insert(data_path="rotation_euler", frame=frame)


# =========================================================================
# SCENE 1 (X = 0): FERN-STYLE RIGGED HUMAN AT KITCHEN TABLE REACHING FOR PILLS
# =========================================================================
bpy.ops.mesh.primitive_plane_add(size=18, location=(0, 0, 0))
bpy.context.active_object.data.materials.append(m_wall)
bpy.ops.mesh.primitive_plane_add(size=18, location=(0, 3.8, 4), rotation=(math.radians(90), 0, 0))
bpy.context.active_object.data.materials.append(m_wall)

# Wooden kitchen table (top surface at z = 0.76)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.73))
tbl = bpy.context.active_object
tbl.scale = (2.3, 1.15, 0.06)
tbl.data.materials.append(m_wood)

# Import real Mixamo-rigged Xbot seated behind table (keep native upright glTF orientation facing camera!)
arm1 = import_fern_xbot((0.0, 0.74, -0.34), rot_euler_deg=None)

# Base seated posture (natural relaxed shoulders, gentle forward lean, head looking at bottles)
pose_bone(arm1, 'mixamorig:LeftUpLeg', rx=-85)
pose_bone(arm1, 'mixamorig:RightUpLeg', rx=-85)
pose_bone(arm1, 'mixamorig:LeftLeg', rx=85)
pose_bone(arm1, 'mixamorig:RightLeg', rx=85)
pose_bone(arm1, 'mixamorig:Spine', rx=12)
pose_bone(arm1, 'mixamorig:Spine1', rx=8)
pose_bone(arm1, 'mixamorig:Neck', rx=12)
pose_bone(arm1, 'mixamorig:Head', rx=14, ry=5, frame=1)
pose_bone(arm1, 'mixamorig:Head', rx=20, ry=-5, frame=75)
pose_bone(arm1, 'mixamorig:Head', rx=6, ry=0, frame=145)

# Right arm resting cleanly down at side/lap (positive rz brings RightArm down in Mixamo T-pose!)
pose_bone(arm1, 'mixamorig:RightShoulder', rx=0, ry=0, rz=12)
pose_bone(arm1, 'mixamorig:RightArm', rx=48, ry=0, rz=76)
pose_bone(arm1, 'mixamorig:RightForeArm', rx=36, rz=14)

# Left arm ANIMATED: resting near Advil bottle -> reaching forward to grab pills -> lifting toward mouth!
pose_bone(arm1, 'mixamorig:LeftShoulder', rz=-12)
pose_bone(arm1, 'mixamorig:LeftArm', rx=50, ry=0, rz=-56, frame=1)
pose_bone(arm1, 'mixamorig:LeftForeArm', rx=36, rz=-14, frame=1)

pose_bone(arm1, 'mixamorig:LeftArm', rx=66, ry=12, rz=-48, frame=75)
pose_bone(arm1, 'mixamorig:LeftForeArm', rx=18, rz=-10, frame=75)

pose_bone(arm1, 'mixamorig:LeftArm', rx=82, ry=18, rz=-32, frame=145)
pose_bone(arm1, 'mixamorig:LeftForeArm', rx=88, rz=-22, frame=145)

# Detailed 3D pill bottles + water glass on wooden table (z = 0.76)
def table_bottle(name, x, y, body_mat):
    g = bpy.data.objects.new(name, None)
    scene.collection.objects.link(g)
    g.location = (x, y, 0.76)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.058, depth=0.16, location=(0, 0, 0.08))
    b = bpy.context.active_object
    b.data.materials.append(body_mat)
    bpy.ops.object.shade_smooth()
    b.parent = g
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.056, depth=0.042, location=(0, 0, 0.175))
    c = bpy.context.active_object
    c.data.materials.append(m_cap)
    bpy.ops.object.shade_smooth()
    c.parent = g
    return g

table_bottle("TableWarfarin", -0.18, 0.14, m_gold)
table_bottle("TableAdvil", 0.06, 0.10, m_red)

bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.048, depth=0.14, location=(0.30, 0.16, 0.83))
wg = bpy.context.active_object
wg.data.materials.append(m_glass)
bpy.ops.object.shade_smooth()

# Subtle sleek glowing crimson hazard arc between Warfarin & Advil
cd = bpy.data.curves.new("TableHazard", type='CURVE')
cd.dimensions = '3D'
cd.bevel_depth = 0.0055
sp = cd.splines.new('BEZIER')
sp.bezier_points.add(2)
for i, co in enumerate([(-0.18, 0.14, 0.94), (-0.06, 0.12, 1.10), (0.06, 0.10, 0.94)]):
    bp = sp.bezier_points[i]
    bp.co = co
    bp.handle_left_type = 'AUTO'
    bp.handle_right_type = 'AUTO'
t_arc = bpy.data.objects.new("TableHazardObj", cd)
scene.collection.objects.link(t_arc)
t_arc.data.materials.append(m_hazard)
t_arc.scale = (0.001, 0.001, 0.001)
t_arc.keyframe_insert(data_path="scale", frame=1)
t_arc.keyframe_insert(data_path="scale", frame=45)
t_arc.scale = (1.0, 1.0, 1.0)
t_arc.keyframe_insert(data_path="scale", frame=72)
t_arc.keyframe_insert(data_path="scale", frame=156)

# Warm Fern documentary spotlight + soft slate ambient fill + cool teal rim
add_light("KitchenSpot", 'SPOT', (0.3, -0.7, 3.0), (20, 0, 10), 460, (1.0, 0.88, 0.70), spot_deg=52)
add_light("KitchenFill", 'AREA', (1.8, -1.5, 2.2), (60, 0, 40), 120, (0.48, 0.62, 0.82), size=3.5)
add_light("KitchenRim", 'AREA', (-2.2, 2.2, 2.2), (-50, 0, -45), 160, (0.45, 0.70, 0.98), size=2.4)


# =========================================================================
# SCENE 2 (X = 20): FERN-STYLE TWILIGHT 3D HOSPITAL ROOM + LIVE ECG MONITOR
# =========================================================================
HX = 20.0
bpy.ops.mesh.primitive_plane_add(size=18, location=(HX, 0, 0))
bpy.context.active_object.data.materials.append(m_wall)
bpy.ops.mesh.primitive_plane_add(size=18, location=(HX, 3.5, 4), rotation=(math.radians(90), 0, 0))
bpy.context.active_object.data.materials.append(m_wall)

bpy.ops.mesh.primitive_cube_add(size=1, location=(HX, 0.2, 0.48))
bed = bpy.context.active_object
bed.scale = (2.3, 1.12, 0.26)
bed.data.materials.append(m_sheet)

bpy.ops.mesh.primitive_cube_add(size=1, location=(HX - 1.15, 0.2, 0.72))
hb = bpy.context.active_object
hb.scale = (0.08, 1.16, 0.88)
hb.data.materials.append(m_metal)

bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=1.0, location=(HX - 0.80, 0.20, 0.67))
pil = bpy.context.active_object
pil.scale = (0.24, 0.40, 0.085)
pil.data.materials.append(m_sheet)
bpy.ops.object.shade_smooth()

# Real rigged anatomical Xbot lying flat on its back on the hospital bed (feet at HX+0.85, head resting right on pillow at HX-0.80!)
arm2 = import_fern_xbot((HX + 0.85, 0.20, 0.74), rot_euler_deg=(0, 90, -90))
pose_bone(arm2, 'mixamorig:LeftArm', rx=10, rz=-74)
pose_bone(arm2, 'mixamorig:RightArm', rx=10, rz=74)

# Soft rounded hospital blanket draped over torso/legs (leaving head & shoulders clearly visible on pillow!)
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.48, depth=1.35, location=(HX + 0.28, 0.20, 0.62), rotation=(0, math.radians(90), 0))
blanket = bpy.context.active_object
blanket.scale = (0.48, 1.02, 1.0)
blanket.data.materials.append(m_sheet)
bpy.ops.object.shade_smooth()

# Stainless steel IV pole + translucent IV bag
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.022, depth=2.1, location=(HX + 1.25, -0.52, 1.05))
bpy.context.active_object.data.materials.append(m_metal)
bpy.ops.mesh.primitive_cube_add(size=1, location=(HX + 1.16, -0.52, 1.82))
iv = bpy.context.active_object
iv.scale = (0.12, 0.06, 0.24)
iv.data.materials.append(m_glass)

# Bedside Vital-Signs Monitor + Glowing ECG Pulse Waveform
bpy.ops.mesh.primitive_cube_add(size=1, location=(HX - 0.92, 1.12, 1.38), rotation=(0, 0, math.radians(-18)))
mon = bpy.context.active_object
mon.scale = (0.64, 0.18, 0.46)
mon.data.materials.append(m_mon_body)

bpy.ops.mesh.primitive_cube_add(size=1, location=(HX - 0.89, 1.02, 1.38), rotation=(0, 0, math.radians(-18)))
scr = bpy.context.active_object
scr.scale = (0.54, 0.02, 0.36)
scr.data.materials.append(m_mon_scr)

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
ecg_obj.location = (HX - 0.88, 1.00, 1.40)
ecg_obj.rotation_euler = (0, 0, math.radians(-18))
ecg_obj.data.materials.append(m_ecg)

bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.028, location=(HX - 0.69, 1.03, 1.54))
led = bpy.context.active_object
led.data.materials.append(m_ecg_warn)
for f in range(157, 289, 18):
    led.scale = (1.35, 1.35, 1.35)
    led.keyframe_insert(data_path="scale", frame=f)
    led.scale = (0.4, 0.4, 0.4)
    led.keyframe_insert(data_path="scale", frame=f + 9)

add_light("HospBlue", 'AREA', (HX - 1.5, -2.5, 2.8), (55, 0, -25), 290, (0.45, 0.72, 1.0), size=3.2)
add_light("HospAmber", 'AREA', (HX + 1.8, 0.5, 2.2), (62, 0, 55), 95, (1.0, 0.52, 0.32), size=1.8)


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

tgt.location = (0.0, 0.40, 1.08)
tgt.keyframe_insert(data_path="location", frame=1)
tgt.location = (-0.04, 0.25, 1.04)
tgt.keyframe_insert(data_path="location", frame=156)

cam.location = (-1.10, -1.55, 1.58)
cam.keyframe_insert(data_path="location", frame=1)
cam.location = (0.55, -1.25, 1.40)
cam.keyframe_insert(data_path="location", frame=156)

tgt.location = (HX - 0.35, 0.42, 1.00)
tgt.keyframe_insert(data_path="location", frame=157)
tgt.location = (HX - 0.55, 0.58, 1.12)
tgt.keyframe_insert(data_path="location", frame=288)

cam.location = (HX + 1.45, -2.35, 1.55)
cam.keyframe_insert(data_path="location", frame=157)
cam.location = (HX - 0.15, -2.05, 1.48)
cam.keyframe_insert(data_path="location", frame=288)

for obj in (cam, tgt):
    if obj.animation_data and obj.animation_data.action:
        for layer in obj.animation_data.action.layers:
            for strip in layer.strips:
                for cb in strip.channelbags:
                    for fc in cb.fcurves:
                        for kp in fc.keyframe_points:
                            if int(kp.co.x) == 156:
                                kp.interpolation = 'CONSTANT'

if PREVIEW_ONLY:
    scene.render.image_settings.media_type = 'IMAGE'
    scene.render.image_settings.file_format = 'PNG'
    for f, name in [(75, "preview_kitchen.png"), (210, "preview_hospital.png")]:
        scene.frame_set(f)
        scene.render.filepath = str(OUT_DIR / name)
        bpy.ops.render.render(write_still=True)
    print("Rendered 2 preview stills cleanly!")
else:
    scene.render.image_settings.media_type = 'VIDEO'
    scene.render.ffmpeg.format = 'MPEG4'
    scene.render.ffmpeg.codec = 'H264'
    scene.render.ffmpeg.constant_rate_factor = 'MEDIUM'
    scene.render.filepath = str(OUT_DIR / "marigold_fern_story.mp4")
    bpy.ops.render.render(animation=True)
    print("Rendered 12s Fern-Style Rigged Human Animation:", scene.render.filepath)
