"""Thenee in 3D: builds the bee in Blender and renders each moving part as its own picture.
Run:  pip install bpy pillow numpy;  python3 tools/thenee3d/model.py out/ [samples] [part ...]
Units are those of the old drawing: a square of 200 x 200, x to the right, y down.  sheet.py then packs the parts.
"""
import math, os, sys
import bpy, numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFilter

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 48
ONLY = sys.argv[3:]
SIZE = 700            # picture size for the 280-unit view, so 2.5 pixels a unit
VIEW, MX, MY = 280, 40, 60   # margins left and above the 200-unit square
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
P = lambda x, y, z=0: Vector((x / 100, -y / 100, z / 100))   # z comes towards the viewer
DARK, GOLD = (0.028, 0.013, 0.006), (1.0, 0.52, 0.035)

def mat(name, color, rough=0.42, coat=0.35, sss=0.0, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = 0.25
    if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (0.12, 0.05, 0.02)
    for n, v in k.items(): b.inputs[n].default_value = v
    return m
dark = mat("dark", DARK, 0.38, 0.5); gold = mat("gold", GOLD, 0.45, 0.3, 0.25)

def mesh(name, verts, faces, material, part, smooth=True, colors=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if colors is not None:
        a = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", np.c_[colors, np.ones(len(colors))].ravel())
    o = bpy.data.objects.new(name, me); o.data.materials.append(material); o["part"] = part; S.collection.objects.link(o); return o
def painted(name, rough=0.42, coat=0.35, sss=0.2):
    m = mat(name, (1, 1, 1), rough, coat, sss); t = m.node_tree; n = t.nodes.new("ShaderNodeVertexColor"); n.layer_name = "Col"
    t.links.new(n.outputs["Color"], t.nodes["Principled BSDF"].inputs["Base Color"]); return m
def ball(c, r, material, part, squash=(1, 1, 1), rot=0, n=48, paint=None):
    """an ellipsoid round c = (x, y, z); paint(x, y, z on the unit ball) may give a colour and a swelling"""
    V, F, C = [], [], []
    N = n * 2
    for i in range(n + 1):
        a = math.pi * i / n
        for j in range(N):
            b = 2 * math.pi * j / N; V.append((math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a)))
    for i in range(n):
        for j in range(N): F.append((i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N))
    V = np.array(V); f = 1.0
    if paint: C, f = paint(V); f = f[:, None]
    W = V * f * np.array([r * squash[0], r * squash[1], r * squash[2]])
    t = math.radians(rot); R = np.array([[math.cos(t), -math.sin(t), 0], [math.sin(t), math.cos(t), 0], [0, 0, 1]]); W = W @ R.T
    return mesh("ball", [P(c[0] + v[0], c[1] - v[1], c[2] + v[2]) for v in W], F, material, part, colors=C if paint else None)
def tube(points, r, material, part, tip=None):
    """a round rope through the points (x, y, z); r is one radius or one per point"""
    cu = bpy.data.curves.new("tube", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 1 / 100; cu.bevel_resolution = 8; cu.resolution_u = 16; cu.use_fill_caps = True
    s = cu.splines.new("NURBS"); s.points.add(len(points) - 1); s.use_endpoint_u = True; s.order_u = min(4, len(points))
    for i, p in enumerate(points): s.points[i].co = (*P(*p), 1); s.points[i].radius = r[i] if isinstance(r, (list, tuple)) else r
    o = bpy.data.objects.new("tube", cu); cu.materials.append(material); o["part"] = part; S.collection.objects.link(o)
    a = r if not isinstance(r, (list, tuple)) else None
    ball(points[0], a or r[0], material, part, n=16); ball(points[-1], a or r[-1], material, part, n=16)
    if tip: ball(points[-1], tip, material, part, n=24)
    return o
step = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))

# ---------------------------------------------------------------- head: a dark hood with a heart-shaped golden face
K = 10  # the face is painted flat, 10 pixels a unit, and laid on the ball from the front
def flat(draw, blur=0):
    im = Image.new("L", (100 * K, 100 * K), 0); draw(ImageDraw.Draw(im)); return np.asarray(im.filter(ImageFilter.GaussianBlur(blur * K)) if blur else im, float) / 255
def bez(p0, *cs, n=40):
    out = []
    for c1, c2, p1 in cs:
        for t in np.linspace(0, 1, n): out.append(tuple((1 - t) ** 3 * np.array(p0) + 3 * (1 - t) ** 2 * t * np.array(c1) + 3 * (1 - t) * t * t * np.array(c2) + t ** 3 * np.array(p1)))
        p0 = p1
    return [((x - 50) * K, (y - 24) * K) for x, y in out]
heart = bez((66, 80), ((65, 60), (81, 48), (100, 60)), ((119, 48), (135, 60), (134, 80)), ((133, 103), (119, 114), (100, 114)), ((81, 114), (67, 103), (66, 80)))
FACE = flat(lambda d: d.polygon(heart, fill=255), 0.35); SWELL = flat(lambda d: d.polygon(heart, fill=255), 1.6)
CHEEK = flat(lambda d: [d.ellipse([(x - 50 - 7) * K, (98 - 24 - 4.6) * K, (x - 50 + 7) * K, (98 - 24 + 4.6) * K], fill=255) for x in (76, 124)], 1.8)
smile = bez((92, 100.5), ((95, 103), (105, 103), (108, 100.5)), ((106.5, 110.5), (93.5, 110.5), (92, 100.5)))
MOUTH = flat(lambda d: d.polygon(smile, fill=255), 0.25)
TONGUE = flat(lambda d: d.ellipse([(100 - 50 - 4.6) * K, (106 - 24) * K, (100 - 50 + 4.6) * K, (112 - 24) * K], fill=255), 0.3) * MOUTH
def on(im, x, y): return im[np.clip(((y - 24) * K).astype(int), 0, 100 * K - 1), np.clip(((x - 50) * K).astype(int), 0, 100 * K - 1)]
def face(V):
    x, y, front = 100 + V[:, 0] * 41, 74 - V[:, 1] * 41, V[:, 2] > 0.02
    f, s, c, m, t = [on(i, x, y) * front for i in (FACE, SWELL, CHEEK, MOUTH, TONGUE)]
    mix = lambda A, B, k: A * (1 - k[:, None]) + np.array(B) * k[:, None]
    C = np.tile(np.array(DARK), (len(V), 1)); C = mix(C, (1.0, 0.56, 0.05), f); C = mix(C, (1.0, 0.18, 0.12), c * 0.75 * f); C = mix(C, (0.24, 0.012, 0.01), m); C = mix(C, (0.9, 0.13, 0.12), t)
    return C, 1 + 0.045 * s - 0.05 * step(m, 0.3, 1)
ball((100, 74, 0), 41, painted("face", 0.48, 0.25, 0.25), "head", (1, 1, 0.92), n=330, paint=face)
ball((100, 94.5, 41), 3.3, mat("nose", (1.0, 0.3, 0.04), 0.3, 0.6), "head", (1.15, 0.85, 0.8), n=24)

# ---------------------------------------------------------------- eyes, a part of their own so that they can blink
def iris(V):
    d = np.hypot(V[:, 0], V[:, 1]); C = np.tile(np.array((0.012, 0.006, 0.004)), (len(V), 1)); up = np.clip(0.5 - V[:, 1] * 0.8, 0.15, 1)
    k = (step(d, 0.42, 0.5) * (1 - step(d, 0.78, 0.86)) * (V[:, 2] > 0) * up)[:, None]
    return C * (1 - k) + np.array((0.42, 0.13, 0.025)) * k, np.ones(len(V))
shine = bpy.data.materials.new("shine"); shine.use_nodes = True; shine.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1, 1, 1, 1); shine.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 1.1
for i, x in enumerate((86.5, 113.5)):
    ball((x, 83, 34.5), 11.5, painted("eye", 0.06, 1.0, 0), "eyes", (0.95, 1.08, 0.55), n=110, paint=iris)
    ball((x - 3.4, 78, 40.5), 3.5, shine, "eyes", (1, 1.1, 0.3), n=16); ball((x + 3.4, 88.5, 40.2), 1.6, shine, "eyes", (1, 1, 0.3), n=12)
    s = -1 if i == 0 else 1
    for a, b in (((8.6, -7), (14, -11)), ((6, -10), (10, -15.5))): tube([(x + s * a[0], 83 + a[1], 36), (x + s * (a[0] + b[0]) / 2, 83 + (a[1] + b[1]) / 2, 37.5), (x + s * b[0], 83 + b[1], 36)], [1.25, 1.1, 0.5], dark, "eyes")
# something went bang in her face: curly eyes, soot, hair on end
for x, s in ((87, 1), (113, 1)):
    tube([(x + s * (2 + 0.62 * a) * math.cos(a), 84 + (2 + 0.62 * a) * math.sin(a), 41) for a in np.linspace(0, 4.4 * math.pi, 40)], 1.7, dark, "dizzy")
for pts in (((71, 95), (75, 99), (80, 97)), ((120, 68), (125, 66), (129, 71)), ((92, 66), (96, 63), (101, 66))): tube([(x, y, 38) for x, y in pts], 2.2, mat("soot", (0.16, 0.1, 0.07), 0.9, 0), "dizzy")
for pts in (((88, 42), (79, 33), (86, 27), (73, 22), (79, 14), (65, 10)), ((112, 42), (121, 33), (114, 27), (127, 22), (121, 14), (135, 10)), ((100, 38), (95, 28), (104, 23), (97, 12))):
    for a, b in zip(pts, pts[1:]): tube([(*a, 0), (*b, 0)], 1.9, dark, "frizz")

# ---------------------------------------------------------------- feelers
tube([(89, 40, 6), (85, 27, 8), (75, 16, 8)], [2.3, 2, 1.8], dark, "antennae", 6.4); tube([(111, 40, 6), (115, 27, 8), (127, 17, 8)], [2.3, 2, 1.8], dark, "antennae", 6.4)

# ---------------------------------------------------------------- body with soft raised stripes, sting, legs, left arm
def stripes(V):
    y = V[:, 1] * 30; k = np.zeros(len(V))
    for c in (17, -1, -19): k = np.maximum(k, step(6.2 - np.abs(y - c), 0, 0.9))
    fat = np.zeros(len(V))
    for c in (17, -1, -19): fat = np.maximum(fat, step(6.8 - np.abs(y - c), 0, 3.2))
    return np.array((1.0, 0.52, 0.035)) * (1 - k[:, None]) + np.array((0.05, 0.02, 0.008)) * k[:, None], 1 + 0.045 * fat
ball((97, 140, 0), 33, painted("body", 0.46, 0.3, 0.2), "torso", (1, 0.94, 0.9), rot=14, n=260, paint=stripes)
tube([(76, 152, -4), (65, 160, -4), (51, 169, -4)], [7, 4, 0.4], dark, "torso")
tube([(86, 162, 8), (83, 172, 10), (77, 181, 12)], [4, 3.8, 4.4], dark, "torso", 5); tube([(110, 163, 8), (112, 174, 10), (109, 183, 12)], [4, 3.8, 4.4], dark, "torso", 5)
tube([(72, 127, 14), (60, 132, 18), (53, 144, 18)], 3.9, dark, "torso", 6.2)
tube([(118, 131, 16), (134, 131, 22), (149, 123, 24)], 3.9, dark, "arm", 6.4)

# ---------------------------------------------------------------- wings: thin, a little see-through, with veins
wing = mat("wing", (1.0, 0.93, 0.82), 0.22, 0.8); t = wing.node_tree; b = t.nodes["Principled BSDF"]
layer = t.nodes.new("ShaderNodeLayerWeight"); layer.inputs[0].default_value = 0.35; ramp = t.nodes.new("ShaderNodeMapRange"); ramp.inputs[3].default_value = 0.72; ramp.inputs[4].default_value = 1.0
t.links.new(layer.outputs["Facing"], ramp.inputs[0]); t.links.new(ramp.outputs[0], b.inputs["Alpha"])
vein = mat("vein", (0.72, 0.5, 0.28), 0.4, 0.2)
def petal(a, b_, w, side, part, z):
    """one wing from the shoulder a to the tip b_, w wide"""
    a, b_ = np.array(a, float), np.array(b_, float); L = np.linalg.norm(b_ - a); u = (b_ - a) / L; v = np.array((-u[1], u[0]))
    n, m = 170, 24; V, F = [], []
    prof = lambda s: w * (math.sin(math.pi * s ** 0.8) ** 0.75) * (0.42 + 0.58 * s) * 1.06 if 0 < s < 1 else 0
    for face_ in (1, -1):
        for i in range(n + 1):
            s = i / n; h = prof(s)
            for j in range(m + 1):
                q = j / m * 2 - 1; p = a + u * L * s + v * q * h
                V.append(P(p[0], p[1], z + 5 * math.sin(s * math.pi) + face_ * 2.0 * math.sqrt(max(0, 1 - q * q)) * min(1, h / 5)))
    for f in (0, 1):
        o = f * (n + 1) * (m + 1)
        for i in range(n):
            for j in range(m):
                c = [o + i * (m + 1) + j, o + (i + 1) * (m + 1) + j, o + (i + 1) * (m + 1) + j + 1, o + i * (m + 1) + j + 1]; F.append(c if f else c[::-1])
    mesh("wing", V, F, wing, part)
    for q in (-0.45, 0.02, 0.45):
        pts = [];
        for s in np.linspace(0.06, 0.82 - abs(q) * 0.25, 7): p = a + u * L * s + v * q * prof(s); pts.append((p[0], p[1], z + 5 * math.sin(s * math.pi) + 2.3))
        tube(pts, [0.85, 0.8, 0.7, 0.6, 0.5, 0.4, 0.25], vein, part)
petal((84, 121), (29, 121), 12, -1, "wingL", -10); petal((84, 117), (31, 72), 19, -1, "wingL", -6)
petal((112, 121), (167, 121), 12, 1, "wingR", -10); petal((112, 117), (165, 72), 19, 1, "wingR", -6)

# ---------------------------------------------------------------- basket full of honey
wood = mat("wood", (0.5, 0.2, 0.05), 0.55, 0.15); rim = mat("rim", (0.3, 0.1, 0.025), 0.5, 0.2); honey = mat("honey", (1.0, 0.4, 0.01), 0.08, 1.0, 0.35)
B = lambda x, y: (150 + (x - 150) * 1.35, 147 + (y - 147) * 1.35)
n, V, F = 72, [], []; rows = 26
for i in range(rows + 1):
    s = i / rows; x0, y0 = B(150, 147 + 34 * s); r = (21 - 6 * s) * 1.35 * (1 + 0.02 * abs(math.sin(s * math.pi * 6)))
    for j in range(n):
        a = 2 * math.pi * j / n; w = 1 + 0.016 * math.sin(a * 18 + (math.pi if int(s * 6) % 2 else 0)); V.append(P(x0 + r * w * math.cos(a), y0 + r * w * math.sin(a) * 0.16, 14 + r * w * math.sin(a) * 0.95))
for i in range(rows):
    for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
F.append(tuple(range(rows * n, rows * n + n))); mesh("basket", V, F, wood, "basket")
def ring(y, r, k): tube([(B(150, 0)[0] + r * math.cos(a), B(0, y)[1] + r * math.sin(a) * 0.16, 14 + r * math.sin(a) * 0.95) for a in np.linspace(0, 2 * math.pi, 40)], k, rim, "basket")
ring(147.5, 29.4, 2.6); ring(180.5, 21, 2.2)
x0, y0 = B(150, 147); ball((x0, y0 - 1.5, 14), 26.5, honey, "basket", (1, 0.52, 0.9), n=60)
for x, l in ((-17, 13), (4, 18), (17, 9)): tube([(x0 + x, y0 - 3, 14 + 24 * math.sqrt(max(0.05, 1 - (x / 27) ** 2))), (x0 + x, y0 + l * 0.5, 17 + 27 * math.sqrt(max(0.05, 1 - (x / 29) ** 2))), (x0 + x, y0 + l, 16 + 26 * math.sqrt(max(0.05, 1 - (x / 29) ** 2)))], [3.4, 2.6, 3.6], honey, "basket")
tube([(*B(136, 146), 14), (*B(139, 124), 14), (*B(150, 111), 14), (*B(161, 124), 14), (*B(164, 146), 14)], 2.9, rim, "basket")

# ---------------------------------------------------------------- light, camera, render
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.cycles.transparent_max_bounces = 8
S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = SIZE; S.render.image_settings.color_mode = "RGBA"
S.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (1, 0.96, 0.9, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.3
def lamp(x, y, z, size, power, color=(1, 1, 1)):
    l = bpy.data.lights.new("l", "AREA"); l.size = size; l.energy = power; l.color = color; o = bpy.data.objects.new("l", l); o.location = P(x, y, z); o.rotation_euler = (P(100, 100, 0) - o.location).to_track_quat("-Z", "Y").to_euler(); S.collection.objects.link(o)
lamp(-70, -130, 230, 1.3, 98, (1, 0.97, 0.9)); lamp(330, 40, 180, 2.0, 15, (1, 0.88, 0.75)); lamp(210, -120, -160, 1.2, 85, (1, 0.95, 0.85)); lamp(60, 330, 120, 2.0, 9, (1, 0.8, 0.55))
c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = VIEW / 100; cam = bpy.data.objects.new("c", c); cam.location = P(VIEW / 2 - MX, VIEW / 2 - MY, 600); S.collection.objects.link(cam); S.camera = cam
parts = ["wingL", "wingR", "torso", "basket", "arm", "antennae", "frizz", "head", "eyes", "dizzy"]
for p in (ONLY or parts):
    for o in S.objects:
        if "part" in o: o.hide_render = o["part"] != p
    S.render.filepath = f"{OUT}/{p}.png"; bpy.ops.render.render(write_still=True)
