import sys, json, struct, numpy as np
sys.path.insert(0, '/home/user/pylib2')
import pymeshlab
f = sys.argv[1]; d = open(f, 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + jl]); b = d[20 + jl + 8:]
def acc(i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC3': 3, 'VEC2': 2, 'VEC4': 4}[a['type']]; dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]
    o = bv.get('byteOffset', 0) + a.get('byteOffset', 0); return np.frombuffer(b, dt, a['count'] * n, o).reshape(-1, n) if n > 1 else np.frombuffer(b, dt, a['count'], o)
p = j['meshes'][0]['primitives'][0]; V = acc(p['attributes']['POSITION']).astype(np.float64); F = acc(p['indices']).reshape(-1, 3).astype(np.int32)
ms = pymeshlab.MeshSet(); ms.add_mesh(pymeshlab.Mesh(V, F))
ms.meshing_remove_duplicate_vertices(); ms.meshing_remove_duplicate_faces(); ms.meshing_remove_null_faces(); ms.meshing_remove_unreferenced_vertices()
print('CLEAN', ms.current_mesh().vertex_number(), ms.current_mesh().face_number())
ms.meshing_decimation_quadric_edge_collapse(targetfacenum=9000, preservenormal=True, preservetopology=False, planarquadric=True, qualitythr=.5)
m = ms.current_mesh(); print('DEC', m.vertex_number(), m.face_number())
np.save(f + '.dV.npy', m.vertex_matrix()); np.save(f + '.dF.npy', m.face_matrix())
