# rig automatico: forma Hunyuan + scheletro Mixamo (survivor.json) + texture da foto fronte/retro
# uso: python3 rig.py survivor.json forma.glb fronte.png retro.png uscita.json
import json, struct, base64, sys, io, os
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

TEMPLATE, SHAPE, FRONT, BACK, OUT = sys.argv[1:6]

CT = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def acc(j, buf, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]
    o = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride')
    if st and st != n * dt.itemsize:
        raw = np.frombuffer(buf, dtype=np.uint8, count=st * a['count'], offset=o).reshape(-1, st)[:, :n * dt.itemsize].copy()
        arr = raw.view(dt).reshape(-1, n)
    else:
        arr = np.frombuffer(buf, dtype=dt, count=a['count'] * n, offset=o).reshape(-1, n)
    if a.get('normalized'): arr = arr.astype(np.float64) / np.iinfo(dt).max
    return arr.astype(np.float64) if dt.kind == 'f' or a.get('normalized') else arr

def nmat(n):
    if 'matrix' in n: return np.array(n['matrix'], dtype=np.float64).reshape(4, 4).T
    M = np.eye(4); t = n.get('translation', [0, 0, 0]); x, y, z, w = n.get('rotation', [0, 0, 0, 1]); s = n.get('scale', [1, 1, 1])
    R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    M[:3, :3] = R * np.array(s); M[:3, 3] = t; return M

tj = json.load(open(TEMPLATE)); tbuf = base64.b64decode(tj['buffers'][0]['uri'].split(',', 1)[1])
N = len(tj['nodes']); parent = [-1] * N
for i, n in enumerate(tj['nodes']):
    for c in n.get('children', []): parent[c] = i
W = [None] * N
def wm(i):
    if W[i] is None: W[i] = nmat(tj['nodes'][i]) if parent[i] < 0 else wm(parent[i]) @ nmat(tj['nodes'][i])
    return W[i]
for i in range(N): wm(i)
skin = tj['skins'][0]; joints = skin['joints']; IBM = acc(tj, tbuf, skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
TV, TJ, TW = [], [], []
for ni, n in enumerate(tj['nodes']):
    if 'mesh' in n and 'skin' in n:
        for p in tj['meshes'][n['mesh']]['primitives']:
            TV.append(acc(tj, tbuf, p['attributes']['POSITION'])); TJ.append(acc(tj, tbuf, p['attributes']['JOINTS_0']).astype(int)); TW.append(acc(tj, tbuf, p['attributes']['WEIGHTS_0']))
TV = np.vstack(TV); TJ = np.vstack(TJ); TW = np.vstack(TW); TW /= TW.sum(1, keepdims=True) + 1e-9
def skinned(Wj):
    S = np.einsum('jab,jbc->jac', Wj, IBM)
    Vh = np.c_[TV, np.ones(len(TV))]
    out = np.zeros((len(TV), 3))
    for k in range(4):
        M = S[TJ[:, k]]; out += TW[:, k:k+1] * np.einsum('nab,nb->na', M, Vh)[:, :3]
    return out
Wj0 = np.array([W[k] for k in joints])
P0 = skinned(Wj0)
def desc(root):
    s = {root}; ch = True
    while ch:
        ch = False
        for i in range(N):
            if parent[i] in s and i not in s: s.add(i); ch = True
    return s
def rz(a):
    c, s = np.cos(a), np.sin(a); M = np.eye(4); M[0, 0] = c; M[0, 1] = -s; M[1, 0] = s; M[1, 1] = c; return M
idx = {tj['nodes'][k].get('name', ''): k for k in range(N)}
la, ra = idx.get('LeftArm'), idx.get('RightArm')
DL, DR = desc(la), desc(ra)
def posed(th):
    Wn = [w.copy() for w in W]
    for arm, D in ((la, DL), (ra, DR)):
        p = W[arm][:3, 3]; sgn = 1 if p[0] > 0 else -1
        T1 = np.eye(4); T1[:3, 3] = p; T2 = np.eye(4); T2[:3, 3] = -p; R = T1 @ rz(-sgn * th) @ T2
        for i in D: Wn[i] = R @ W[i]
    return Wn
print('template verts', len(TV), 'joints', len(joints), 'height', P0[:, 1].min(), P0[:, 1].max())

b = open(SHAPE, 'rb').read(); l = struct.unpack('<I', b[12:16])[0]; sj = json.loads(b[20:20+l]); sbuf = b[20+l+8:]
p = sj['meshes'][0]['primitives'][0]; V = acc(sj, sbuf, p['attributes']['POSITION']); F = acc(sj, sbuf, p['indices']).reshape(-1, 3).astype(np.int64)
if os.path.exists(SHAPE + '.dV.npy'): V = np.load(SHAPE + '.dV.npy').astype(np.float64); F = np.load(SHAPE + '.dF.npy').astype(np.int64)
print('target', len(V), len(F))
H = P0[:, 1].max() - P0[:, 1].min(); k = H / (V[:, 1].max() - V[:, 1].min())
V = V * k; V[:, 1] += P0[:, 1].min() - V[:, 1].min()
for a in (0, 2): V[:, a] += (P0[:, a].min() + P0[:, a].max()) / 2 - (V[:, a].min() + V[:, a].max()) / 2
best = None
for deg in range(0, 76, 5):
    Wn = posed(np.radians(deg)); Pt = skinned(np.array([Wn[k2] for k2 in joints])); d, _ = cKDTree(Pt).query(V)
    sc = d.mean()
    if best is None or sc < best[0]: best = (sc, deg, Wn, Pt)
print('best arm angle', best[1], 'err', best[0] / H)
_, deg, Wn, Pt = best
d, nn = cKDTree(Pt).query(V, k=8)
w = 1 / (d ** 2 + (H * 0.004) ** 2)
NJ = len(joints); acc_w = np.zeros((len(V), NJ))
for kk in range(8):
    tw = TW[nn[:, kk]]; tjj = TJ[nn[:, kk]]
    for q in range(4): np.add.at(acc_w, (np.arange(len(V)), tjj[:, q]), w[:, kk] * tw[:, q])
JN = [tj['nodes'][j].get('name', '') for j in joints]
import re as _re
def side_of(n):
    for sd in ('Left', 'Right'):
        if _re.search(sd + r'(Arm|ForeArm|Hand)', n): return sd
    return None
armL = np.array([side_of(n) == 'Left' for n in JN]); armR = np.array([side_of(n) == 'Right' for n in JN])
legs = np.array([bool(_re.search(r'UpLeg|Leg|Foot|Toe|Hips', n)) for n in JN])
for i_, n_ in enumerate(JN):
    m_ = _re.match(r'(mixamorig:)?(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)\d', n_)
    if m_:
        hj = JN.index((m_.group(1) or '') + m_.group(2) + 'Hand'); acc_w[:, hj] += acc_w[:, i_]; acc_w[:, i_] = 0
lab = np.where(acc_w[:, armL].sum(1) > acc_w[:, ~(armL | armR)].sum(1) * 1.0, 1, 0)
lab = np.where(acc_w[:, armR].sum(1) > np.maximum(acc_w[:, ~(armL | armR)].sum(1), acc_w[:, armL].sum(1)), 2, lab)
import scipy.sparse as sp
E_ = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]; A = sp.coo_matrix((np.ones(len(E_)), (E_[:, 0], E_[:, 1])), shape=(len(V), len(V))); A = ((A + A.T) > 0).astype(float).tocsr()
for it in range(12):
    votes = np.stack([A @ (lab == k) + 1.5 * (lab == k) for k in range(3)], 1); lab = votes.argmax(1)
for k, msk in ((0, armL | armR), (1, armR | legs), (2, armL | legs)):
    sel = lab == k; acc_w[np.ix_(sel, msk)] = 0
print('labels', np.bincount(lab, minlength=3))
domleg = legs[acc_w.argmax(1)]
fl = lab[F]; mixed = (fl.max(1) != fl.min(1)) & ((domleg[F] & (fl == 0)).any(1))
print('cut fused faces', mixed.sum()); F = F[~mixed]
from scipy.sparse.csgraph import connected_components
E2 = np.r_[F[:, [0, 1]], F[:, [1, 2]]]; G2 = sp.coo_matrix((np.ones(len(E2)), (E2[:, 0], E2[:, 1])), shape=(len(V), len(V)))
nc, cl = connected_components(G2, directed=False); szs = np.bincount(cl); print('components', sorted(szs)[-6:])
used = np.zeros(len(V), bool); used[F.ravel()] = True
armv = np.where((lab > 0) & used)[0]; tr = cKDTree(V[armv])
for c_ in np.where(szs < 0.15 * len(V))[0]:
    vs = np.where((cl == c_) & used)[0]
    if len(vs) == 0: continue
    if (lab[vs] > 0).mean() > 0.5: continue
    _, nn_ = tr.query(V[vs]); acc_w[vs] = acc_w[armv[nn_]]; print('reassigned island', len(vs))
zr = acc_w.sum(1) <= 1e-12
if zr.any():
    ok_ = np.where(~zr)[0]; _, nn_ = cKDTree(V[ok_]).query(V[zr]); acc_w[zr] = acc_w[ok_[nn_]]; print('filled empty weights', zr.sum())
top = np.argsort(-acc_w, 1)[:, :4]; topw = np.take_along_axis(acc_w, top, 1); topw /= topw.sum(1, keepdims=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from mask import fmask
from scipy.ndimage import uniform_filter, binary_erosion
TW_, TH_ = 512, 1024
def crop(path):
    im = Image.open(path).convert('RGB'); m = fmask(path); ys, xs = np.where(m); bx = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    c = np.asarray(im.crop(bx).resize((TW_, TH_), Image.LANCZOS)).astype(np.float64)
    mm = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).crop(bx).resize((TW_, TH_), Image.BILINEAR)) > 200
    mm = binary_erosion(mm, iterations=2).astype(np.float64); col = c * mm[..., None]
    for it in range(80):
        cb = np.stack([uniform_filter(col[..., k], 5) for k in range(3)], -1); mb = uniform_filter(mm, 5)
        fill = (mm == 0) & (mb > 1e-3)
        if not fill.any(): break
        col[fill] = cb[fill] / mb[fill][:, None]; mm[fill] = 1
    return Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))
atlas = Image.new('RGB', (1024, 1024)); atlas.paste(crop(FRONT), (0, 0)); atlas.paste(crop(BACK), (512, 0))
fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12
side = (fn[:, 2] < 0).astype(int)
x0, x1, y0, y1 = V[:, 0].min(), V[:, 0].max(), V[:, 1].min(), V[:, 1].max()
key = {}; NUV = []; NF = np.zeros_like(F); src = []
for fi_, f in enumerate(F):
    s = side[fi_]
    for c in range(3):
        v = f[c]; kk = (v, s)
        if kk not in key:
            key[kk] = len(src); src.append(v)
            u = (V[v, 0] - x0) / (x1 - x0); vv = (V[v, 1] - y0) / (y1 - y0)
            NUV.append(((u * 0.5) if s == 0 else (0.5 + (1 - u) * 0.5), 1 - vv))
        NF[fi_, c] = key[kk]
src = np.array(src); P = V[src]; UV = np.array(NUV); JJ = top[src]; WW = topw[src]
vn = np.zeros_like(V)
for c in range(3): np.add.at(vn, F[:, c], fn)
vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12; NR = vn[src]
print('out verts', len(P), 'faces', len(NF))
roots = [i for i in range(N) if parent[i] < 0]
skel_nodes = sorted(set().union(*[desc(r) for r in roots]) - {i for i in range(N) if 'mesh' in tj['nodes'][i]})
remap = {o: n for n, o in enumerate(skel_nodes)}
nodes = []
for o in skel_nodes:
    n = tj['nodes'][o]; L = Wn[o] if parent[o] < 0 else np.linalg.inv(Wn[parent[o]]) @ Wn[o]
    nd = {'name': n.get('name', ''), 'matrix': L.T.reshape(-1).tolist()}
    ch = [remap[c] for c in n.get('children', []) if c in remap]
    if ch: nd['children'] = ch
    nodes.append(nd)
mesh_node = len(nodes); nodes.append({'name': 'char_mesh', 'mesh': 0, 'skin': 0})
ibm_new = np.array([np.linalg.inv(Wn[k2]) for k2 in joints])
blob = bytearray(); views = []; accs = []
def add(arr, comp, typ, target=None, mn=False):
    global blob
    while len(blob) % 4: blob += b'\0'
    data = arr.tobytes(); bv = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data)}
    if target: bv['target'] = target
    views.append(bv); blob += data
    a = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(arr), 'type': typ}
    if mn: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    accs.append(a); return len(accs) - 1
aP = add(P.astype(np.float32), 5126, 'VEC3', 34962, True); aN = add(NR.astype(np.float32), 5126, 'VEC3', 34962)
aU = add(UV.astype(np.float32), 5126, 'VEC2', 34962); aJ = add(JJ.astype(np.uint16), 5123, 'VEC4', 34962); aW = add(WW.astype(np.float32), 5126, 'VEC4', 34962)
aI = add(NF.reshape(-1).astype(np.uint32), 5125, 'SCALAR', 34963); aM = add(ibm_new.transpose(0, 2, 1).reshape(-1, 16).astype(np.float32), 5126, 'MAT4')
bio = io.BytesIO(); atlas.save(bio, 'JPEG', quality=86); img = bio.getvalue()
while len(blob) % 4: blob += b'\0'
views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(img)}); blob += img
g = {'asset': {'version': '2.0', 'generator': 'zona-morta rig.py'}, 'scene': 0, 'scenes': [{'nodes': [remap[r] for r in roots if r in remap] + [mesh_node]}],
     'nodes': nodes, 'meshes': [{'primitives': [{'attributes': {'POSITION': aP, 'NORMAL': aN, 'TEXCOORD_0': aU, 'JOINTS_0': aJ, 'WEIGHTS_0': aW}, 'indices': aI, 'material': 0}]}],
     'skins': [{'joints': [remap[k2] for k2 in joints], 'inverseBindMatrices': aM, 'skeleton': remap[skin.get('skeleton', joints[0])]}],
     'materials': [{'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 0.92}}],
     'textures': [{'source': 0, 'sampler': 0}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}], 'images': [{'bufferView': len(views) - 1, 'mimeType': 'image/jpeg'}],
     'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(blob), 'uri': 'data:application/octet-stream;base64,' + base64.b64encode(bytes(blob)).decode()}]}
json.dump(g, open(OUT, 'w'))
atlas.save(OUT.replace('.json', '_atlas.jpg'), quality=80)
print('written', OUT, len(blob))
