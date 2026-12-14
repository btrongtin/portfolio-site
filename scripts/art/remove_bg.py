"""Removes a flat background with BiRefNet and writes an RGBA PNG.

Usage: local/art/.venv/Scripts/python scripts/art/remove_bg.py <in> <out.png>
The environment variable BIREFNET_MODEL points to the ONNX file.
"""

import os
import sys

import numpy as np
import onnxruntime as ort
from PIL import Image

INPUT_SHAPE = [1, 3, 1024, 1024]
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)
RAW_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "local", "art", "raw")


def output_problem(source, target):
    """Why `target` must not be written, or None. Same rules as lib/paths.mjs."""

    def canonical(file):
        return os.path.normcase(os.path.realpath(file))

    output = canonical(target)
    if output == canonical(source):
        return f"input and output are the same file: {target}"
    raw = canonical(RAW_DIR)
    if output == raw or output.startswith(raw + os.sep):
        return f"local/art/raw/ is read-only, choose another output: {target}"
    return None


def load_session(model_path):
    # The arena keeps every freed buffer and ran out of memory on a 16 GB
    # machine. Without it the run is a little slower, with the same result.
    options = ort.SessionOptions()
    options.enable_cpu_mem_arena = False
    options.enable_mem_pattern = False
    session = ort.InferenceSession(
        model_path, options, providers=["CPUExecutionProvider"]
    )
    for kind, nodes in (("input", session.get_inputs()), ("output", session.get_outputs())):
        for node in nodes:
            print(f"{kind} {node.name}: {node.shape}")
    shape = session.get_inputs()[0].shape
    if shape != INPUT_SHAPE:
        sys.exit(f"wrong model: input shape is {shape}, expected {INPUT_SHAPE}")
    return session


def alpha_mask(session, image):
    """Foreground probability of an RGB image, as a grey image of the same size."""
    size = (INPUT_SHAPE[3], INPUT_SHAPE[2])
    resized = image.resize(size, Image.Resampling.BILINEAR)
    pixels = (np.asarray(resized, dtype=np.float32) / 255 - MEAN) / STD
    batch = pixels.transpose(2, 0, 1)[np.newaxis]
    # The model gives logits; the last output is the final prediction.
    logits = session.run(None, {session.get_inputs()[0].name: batch})[-1]
    probability = 1 / (1 + np.exp(-np.squeeze(logits)))
    mask = Image.fromarray(np.round(probability * 255).astype(np.uint8))
    return mask.resize(image.size, Image.Resampling.BILINEAR)


def main(args):
    if len(args) != 2 or not args[1].lower().endswith(".png"):
        sys.exit("usage: remove_bg.py <in> <out.png>")
    source, target = args
    if problem := output_problem(source, target):
        sys.exit(problem)
    model_path = os.environ.get("BIREFNET_MODEL")
    if not model_path or not os.path.isfile(model_path):
        sys.exit("set BIREFNET_MODEL to the BiRefNet ONNX file")

    image = Image.open(source).convert("RGB")
    session = load_session(model_path)
    mask = alpha_mask(session, image)
    image.putalpha(mask)
    os.makedirs(os.path.dirname(os.path.abspath(target)), exist_ok=True)
    image.save(target)
    print(f"{target}: {image.width}x{image.height}")


if __name__ == "__main__":
    main(sys.argv[1:])
