import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
def fmask(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int)
    sat = a.max(2) - a.min(2); br = a.mean(2)
    cand = (sat < 14) & (br > 150)
    lab, n = nd.label(cand); border = set(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]) - {0}
    bg = np.isin(lab, list(border)); m = nd.binary_fill_holes(~bg)
    m = nd.binary_opening(m, iterations=2); lab, n = nd.label(m)
    if n > 1: sz = nd.sum(m, lab, range(1, n + 1)); m = lab == (1 + np.argmax(sz))
    return m
if __name__ == '__main__':
    for p in sys.argv[1:]:
        m = fmask(p); ys, xs = np.where(m); print(p, m.shape, xs.min(), ys.min(), xs.max(), ys.max())
        Image.fromarray((m * 255).astype(np.uint8)).save(p + '.mask.png')
