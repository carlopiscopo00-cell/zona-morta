#!/bin/bash
# prepara la sandbox per la pipeline 3D (gradio_client, scipy, pymeshlab + libOpenGL)
set -e
cd /home/user
[ -d venv2 ] || python3 -m venv venv2
export HOME=/home/user PIP_CACHE_DIR=/home/user/.pipc
env -u PYTHONPATH venv2/bin/pip install -q --target /home/user/pylib gradio_client scipy pillow numpy
env -u PYTHONPATH venv2/bin/pip install -q --target /home/user/pylib2 pymeshlab
mkdir -p /home/user/gl && cd /home/user/gl
for u in libopengl0_1.6.0-1_amd64.deb libglvnd0_1.6.0-1_amd64.deb; do curl -sfLO http://deb.debian.org/debian/pool/main/libg/libglvnd/$u; done
for d in *.deb; do dpkg -x "$d" . ; done 2>/dev/null || true
echo SETUP_OK
