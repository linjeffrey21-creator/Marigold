"""
Marigold — Detailed 3D Blender 5.2 Problem Animation (12s @ 30fps, 1280x720)
Renders 3 highly detailed 3D prescription pill bottles (ridged screw caps, matte colored sleeves,
clear refractive glass bases filled with stacked 3D glossy gelcaps, spilled capsules on a warm
marble counter, and an animated pulsing crimson interaction hazard arc between Warfarin & Ibuprofen).
"""
import bpy
import math
import random
from pathlib import Path

OUT_DIR = Path(r"C:\Users\santi\.gemini\antigravity\scratch\medcheck\submission\blender_intro")
OUT_DIR.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.eevee.taa_render_samples = 16
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 192  # 8 seconds @ 24fps

# Color management for crisp commercial studio look
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Punchy'

# Soft warm studio world
world = bpy.data.worlds.new("StudioWorld")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
bg.inputs[0].default_value = (0.93, 0.94, 0.96, 1.0)
bg.inputs[1].default_value = 0.65


def make_pbr_mat(name, color, roughness=0.3, metallic=0.0, transmission=0.0, ior=1.48, emission=None, emission_strength=0.0, coat=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    if "IOR" in bsdf.inputs:
        bsdf.inputs["IOR"].default_value = ior
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


# Materials
mat_counter = make_pbr_mat("MarbleCounter", (0.94, 0.93, 0.91), roughness=0.18, coat=0.35)
mat_cap = make_pbr_mat("WhiteCap", (0.97, 0.97, 0.98), roughness=0.28)
mat_glass = make_pbr_mat("BottleGlass", (0.96, 0.98, 1.0), roughness=0.04, transmission=0.92, ior=1.52, coat=0.8)
mat_glass.use_backface_culling = False

mat_gold_sleeve = make_pbr_mat("GoldSleeve", (0.95, 0.72, 0.08), roughness=0.42)
mat_crimson_sleeve = make_pbr_mat("CrimsonSleeve", (0.68, 0.08, 0.24), roughness=0.42)
mat_blue_sleeve = make_pbr_mat("BlueSleeve", (0.24, 0.46, 0.62), roughness=0.42)

mat_gold_gel = make_pbr_mat("GoldGelcap", (0.98, 0.64, 0.05), roughness=0.08, transmission=0.62, coat=0.9, emission=(0.95, 0.55, 0.04), emission_strength=0.45)
mat_crimson_gel = make_pbr_mat("CrimsonGelcap", (0.86, 0.06, 0.22), roughness=0.08, transmission=0.58, coat=0.9, emission=(0.82, 0.05, 0.18), emission_strength=0.45)
mat_blue_gel = make_pbr_mat("BlueGelcap", (0.12, 0.58, 0.88), roughness=0.08, transmission=0.62, coat=0.9, emission=(0.10, 0.52, 0.85), emission_strength=0.4)

mat_hazard = make_pbr_mat("HazardArc", (0.95, 0.08, 0.24), roughness=0.2, emission=(1.0, 0.10, 0.28), emission_strength=6.5)

# Studio seamless cyclorama floor
bpy.ops.mesh.primitive_plane_add(size=24, location=(0, 0, 0))
floor = bpy.context.active_object
floor.data.materials.append(mat_counter)

# 3-point commercial studio lighting
def add_area_light(name, loc, rot_deg, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name, type='AREA')
    ld.energy = energy
    ld.size = size
    ld.color = color
    ob = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    return ob

add_area_light("KeyLight", (-3.2, -3.5, 4.2), (52, 0, -40), 420, 3.2, (1.0, 0.97, 0.93))
add_area_light("FillLight", (3.8, -2.5, 2.8), (62, 0, 52), 210, 3.8, (0.90, 0.95, 1.0))
add_area_light("RimLight", (0.0, 3.6, 3.2), (-55, 0, 0), 340, 4.5, (1.0, 0.94, 0.88))


def build_detailed_bottle(name, x_pos, y_pos, rot_z_deg, sleeve_mat, gel_mat, seed):
    rng = random.Random(seed)
    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    root.location = (x_pos, y_pos, 0.0)
    root.rotation_euler = (0, 0, math.radians(rot_z_deg))

    # 1. Thick Clear Glass Lower Base (0.0 -> 0.65)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.46, depth=0.66, location=(0, 0, 0.33))
    glass_base = bpy.context.active_object
    glass_base.data.materials.append(mat_glass)
    bpy.ops.object.shade_smooth()
    glass_base.parent = root

    # 2. Matte Colored Upper Cylinder Sleeve (0.62 -> 1.68)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.468, depth=1.08, location=(0, 0, 1.16))
    sleeve = bpy.context.active_object
    sleeve.data.materials.append(sleeve_mat)
    bpy.ops.object.shade_smooth()
    sleeve.parent = root

    # 3. Clear Glass Shoulder / Neck (1.68 -> 1.82)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.42, depth=0.14, location=(0, 0, 1.75))
    neck = bpy.context.active_object
    neck.data.materials.append(mat_glass)
    bpy.ops.object.shade_smooth()
    neck.parent = root

    # 4. Sculpted Ridged White Screw Cap (1.80 -> 2.16)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.455, depth=0.36, location=(0, 0, 1.98))
    cap = bpy.context.active_object
    cap.data.materials.append(mat_cap)
    bpy.ops.object.shade_smooth()
    cap.parent = root

    # 32 Individual Vertical Cap Ridges
    for i in range(32):
        ang = (i / 32.0) * math.tau
        rx = math.cos(ang) * 0.455
        ry = math.sin(ang) * 0.455
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.016, depth=0.31, location=(rx, ry, 1.98))
        rib = bpy.context.active_object
        rib.data.materials.append(mat_cap)
        rib.parent = root

    # 5. 18 Individual 3D Glossy Gelcap Capsules Stacked Inside Glass Base
    for layer in range(3):
        z = 0.14 + layer * 0.165
        for k in range(6):
            ang = (k / 6.0) * math.tau + layer * 0.45 + rng.uniform(-0.12, 0.12)
            rad = rng.uniform(0.14, 0.28)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.095, location=(math.cos(ang)*rad, math.sin(ang)*rad, z))
            pill = bpy.context.active_object
            pill.scale = (1.65, 0.92, 0.92)
            pill.rotation_euler = (rng.uniform(-0.4, 0.4), rng.uniform(-0.4, 0.4), ang + rng.uniform(-0.5, 0.5))
            pill.data.materials.append(gel_mat)
            bpy.ops.object.shade_smooth()
            pill.parent = root

    return root


b_warfarin = build_detailed_bottle("WarfarinBottle", -1.45, 0.05, 14, mat_gold_sleeve, mat_gold_gel, 11)
b_ibuprofen = build_detailed_bottle("IbuprofenBottle", 0.0, -0.10, -4, mat_crimson_sleeve, mat_crimson_gel, 22)
b_aspirin = build_detailed_bottle("AspirinBottle", 1.45, 0.08, -16, mat_blue_sleeve, mat_blue_gel, 33)

# Spilled glossy gelcaps on marble counter in foreground for photorealistic storytelling
spilled_specs = [
    (-0.82, -0.78, 0.082, 24, mat_gold_gel),
    (-0.58, -0.92, 0.082, -38, mat_gold_gel),
    (0.42, -0.84, 0.082, 62, mat_crimson_gel),
    (0.66, -0.72, 0.082, -18, mat_crimson_gel),
    (1.12, -0.88, 0.082, 41, mat_blue_gel),
]
for sx, sy, sz, srot, smat in spilled_specs:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.085, location=(sx, sy, sz))
    sp = bpy.context.active_object
    sp.scale = (1.72, 0.92, 0.92)
    sp.rotation_euler = (0, 0, math.radians(srot))
    sp.data.materials.append(smat)
    bpy.ops.object.shade_smooth()

# Animated Glowing 3D Hazard Energy Arc between Warfarin (-1.45) and Ibuprofen (0.0)
curve_data = bpy.data.curves.new("HazardArcCurve", type='CURVE')
curve_data.dimensions = '3D'
curve_data.bevel_depth = 0.032
curve_data.bevel_resolution = 6
spline = curve_data.splines.new('BEZIER')
spline.bezier_points.add(2)
pts = [(-1.35, 0.05, 1.35), (-0.68, -0.18, 2.25), (-0.08, -0.10, 1.35)]
for i, co in enumerate(pts):
    bp = spline.bezier_points[i]
    bp.co = co
    bp.handle_left_type = 'AUTO'
    bp.handle_right_type = 'AUTO'
arc_obj = bpy.data.objects.new("HazardArc", curve_data)
scene.collection.objects.link(arc_obj)
arc_obj.data.materials.append(mat_hazard)

# Animate hazard arc appearing and pulsing between frame 60 and 192
arc_obj.scale = (0.001, 0.001, 0.001)
arc_obj.keyframe_insert(data_path="scale", frame=1)
arc_obj.keyframe_insert(data_path="scale", frame=55)
arc_obj.scale = (1.0, 1.0, 1.0)
arc_obj.keyframe_insert(data_path="scale", frame=80)
arc_obj.scale = (1.06, 1.06, 1.06)
arc_obj.keyframe_insert(data_path="scale", frame=115)
arc_obj.scale = (0.97, 0.97, 0.97)
arc_obj.keyframe_insert(data_path="scale", frame=145)
arc_obj.scale = (1.04, 1.04, 1.04)
arc_obj.keyframe_insert(data_path="scale", frame=172)
arc_obj.scale = (1.0, 1.0, 1.0)
arc_obj.keyframe_insert(data_path="scale", frame=192)

# Subtle dramatic bottle glide-in between Warfarin & Ibuprofen
b_warfarin.keyframe_insert(data_path="location", frame=1)
b_warfarin.keyframe_insert(data_path="location", frame=48)
b_warfarin.location.x = -1.18
b_warfarin.keyframe_insert(data_path="location", frame=88)
b_warfarin.keyframe_insert(data_path="location", frame=192)

# Smooth Cinematic Camera Orbit & Dolly
cam_data = bpy.data.cameras.new("StudioCam")
cam_data.lens = 48
cam_data.dof.use_dof = True
cam_data.dof.focus_distance = 5.4
cam_data.dof.aperture_fstop = 4.0
cam = bpy.data.objects.new("StudioCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

target = bpy.data.objects.new("CamTarget", None)
scene.collection.objects.link(target)
target.location = (0.0, 0.0, 1.08)
track = cam.constraints.new(type='TRACK_TO')
track.target = target
track.track_axis = 'TRACK_NEGATIVE_Z'
track.up_axis = 'UP_Y'

cam.location = (-2.6, -5.6, 2.35)
cam.keyframe_insert(data_path="location", frame=1)
cam.location = (-0.5, -4.75, 1.78)
cam.keyframe_insert(data_path="location", frame=84)
cam.location = (1.35, -4.95, 1.95)
cam.keyframe_insert(data_path="location", frame=156)
cam.location = (1.65, -5.35, 2.25)
cam.keyframe_insert(data_path="location", frame=192)

# Render directly to MP4 video (Blender 5.2 API)
scene.render.image_settings.media_type = 'VIDEO'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'MEDIUM'
scene.render.filepath = str(OUT_DIR / "marigold_3d_intro.mp4")

bpy.ops.render.render(animation=True)
print("Rendered 12s 3D Blender intro:", scene.render.filepath)
