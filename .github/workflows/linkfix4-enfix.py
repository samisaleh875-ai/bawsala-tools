#!/usr/bin/env python3
"""Normalise the nine new English tool pages: a browser upload renamed some to
"index (2).html" etc. Move each into index.html and drop leftovers."""
import glob, os, re, collections

stats = collections.Counter()
for d in sorted(glob.glob("en/tools/*/")):
    target = os.path.join(d, "index.html")
    strays = [f for f in glob.glob(os.path.join(d, "index (*).html"))]
    if not strays:
        continue
    strays.sort()
    if not os.path.exists(target):
        os.rename(strays[0], target)
        stats["renamed"] += 1
        print("renamed", strays[0], "->", target)
        strays = strays[1:]
    for s in strays:
        os.remove(s)
        stats["removed"] += 1
        print("removed stray", s)
print(dict(stats))
