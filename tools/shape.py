# forma 3D (senza texture) da un'immagine frontale, con lo Space pubblico Hunyuan3D-2
# uso: python3 shape.py input.png output.glb
import sys, shutil, glob, os
from gradio_client import Client, handle_file
img, out = sys.argv[1], sys.argv[2]
c = Client('tencent/Hunyuan3D-2', verbose=False)
r = c.predict(caption=None, image=handle_file(img), mv_image_front=None, mv_image_back=None, mv_image_left=None, mv_image_right=None, steps=20, guidance_scale=5.0, seed=1234, octree_resolution=256, check_box_rembg=True, num_chunks=8000, randomize_seed=False, api_name='/shape_generation')
src = r[0] if isinstance(r, (list, tuple)) else r
if isinstance(src, dict): src = src.get('value') or src.get('path')
if not src or not os.path.exists(str(src)): src = sorted(glob.glob('/tmp/gradio/**/white_mesh.glb', recursive=True), key=os.path.getmtime)[-1]
shutil.copy(src, out); print('OK', out)
