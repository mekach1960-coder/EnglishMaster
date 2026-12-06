# -*- coding: utf-8 -*-
"""Builds a portable Python (no installation needed) with faster-whisper, for the voice conversation.

    <python-that-has-faster-whisper> make_runtime.py <target-dir>

Copies the base Python install (trimmed) and only the packages faster-whisper needs at runtime.
onnxruntime is left out: it is only used for VAD, and stt_server.py runs with vad_filter=False.
"""
import os
import re
import shutil
import sys
import importlib.metadata as md

from packaging.requirements import Requirement

TARGET = os.path.abspath(sys.argv[1])
SKIP_DISTS = {"onnxruntime", "sympy", "mpmath", "coloredlogs", "humanfriendly", "flatbuffers", "protobuf", "pyreadline3"}
BASE_SKIP_DIRS = {"lib/site-packages", "lib/test", "lib/idlelib", "lib/tkinter", "lib/turtledemo", "lib/ensurepip",
                  "lib/venv", "lib/lib2to3", "tcl", "doc", "tools", "include", "libs", "scripts"}
BASE_SKIP_FILES = re.compile(r"(_tkinter\.pyd|tcl86t\.dll|tk86t\.dll|\.pdb|\.pyc|pythonw?_d\.exe)$", re.I)


def norm(n):
    return re.sub(r"[-_.]+", "-", n).lower()


def copy_base():
    base = sys.base_prefix
    for root, dirs, files in os.walk(base):
        rel = os.path.relpath(root, base).replace("\\", "/").lower()
        rel = "" if rel == "." else rel
        dirs[:] = [d for d in dirs if d != "__pycache__" and (rel + "/" + d.lower()).lstrip("/") not in BASE_SKIP_DIRS]
        for f in files:
            if BASE_SKIP_FILES.search(f):
                continue
            dst = os.path.join(TARGET, os.path.relpath(root, base), f)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(os.path.join(root, f), dst)


def wanted_dists():
    env = {"extra": ""}
    seen, todo = {}, ["faster-whisper"]
    while todo:
        name = norm(todo.pop())
        if name in seen or name in SKIP_DISTS:
            continue
        d = md.distribution(name)
        seen[name] = d
        for r in d.requires or []:
            req = Requirement(r)
            if req.marker and not req.marker.evaluate(env):
                continue
            todo.append(req.name)
    return seen


def copy_dists(dists):
    sp = os.path.join(TARGET, "Lib", "site-packages")
    for name, d in sorted(dists.items()):
        n = 0
        for f in d.files or []:
            s = str(f)
            if "__pycache__" in s or s.endswith(".pyc") or s.startswith(".."):
                continue
            src = d.locate_file(f)
            if not os.path.isfile(src):
                continue
            dst = os.path.join(sp, s)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(src, dst)
            n += 1
        print(f"  {name} {d.version}: {n} files")


if __name__ == "__main__":
    if os.path.exists(TARGET):
        shutil.rmtree(TARGET)
    copy_base()
    copy_dists(wanted_dists())
    print("done:", TARGET)
