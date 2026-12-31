---
title: tinyLLM
headline: A language model engine in C++ with no ML libraries, checked step by step against PyTorch
slug: tinyllm
category: ai
summary: A CPU inference engine written from scratch in C++20. It loads pretrained Llama-style models, including GGUF files, and generates text using only the C++ standard library and the Windows API.
featured: true
order: 1
role: Solo project
# First and last commits: 26 and 30 December 2026.
dates: Dec 2026
tech: [C++20, AVX2 / FMA, Multithreading, Quantization, GGUF, CMake, Python, PyTorch (reference tests)]
metrics:
  - Every compared step matches PyTorch within 1e-4
  - Generates text 14x faster than its first scalar version at full precision, and 54x faster with 4-bit weights
  - 1.2 to 1.4x llama.cpp's text generation speed on SmolLM2-135M, on one laptop CPU
repo: https://github.com/LegendaryBean123/tinyLLM
demo: null
video: null
cover: ./cover.png
coverAlt: Bar chart of tokens generated per second on the stories110M model after each optimization, rising from 17 for the first scalar version to 239 at full precision, 689 with 8-bit weights and 914 with 4-bit weights.
status: complete
next:
  - Rearrange 4-bit weights at load time, as llama.cpp does, to speed up 4-bit prompts.
  - Support more GGUF models and tokenizers, and platforms other than Windows.
---

## Problem

Most programs that run a language model leave the hard parts to a library. I built tinyLLM to
understand how language models work below that level: reading the weights, splitting text into
tokens, running the transformer and choosing the next word. Two questions guided it. How do you prove
that a from-scratch version is correct, and what limits its speed on an ordinary laptop?

## Approach

- Wrote the tokenizers, transformer, KV cache and sampler in C++20, with a parser for the GGUF files
  that llama.cpp uses. Weights are memory-mapped and used in place, without copying.
- Kept a second, deliberately simple version of the model as a reference for the fast one.
- Compared every intermediate step of the first layer, and the output of every layer, with PyTorch.
  Then I **planted five realistic bugs** to confirm that the tests catch them.
- Sped it up with AVX2 instructions, a thread pool and cache-friendly matrix multiplication, then
  added 8-bit and 4-bit weights.
- Compared speeds by alternating between builds, because single runs were too noisy to trust.
- Used Claude Code as an AI coding assistant.

## Results

- **Correct:** 200 of 200 generated tokens match PyTorch on two models, and 100 of 100 match llama.cpp
  on SmolLM2-135M at full precision.
- **Faster than where it started:** on a 110-million-parameter model, generation rose from 17 to 239
  tokens per second, 80% of what the laptop's memory bandwidth allows. With 4-bit weights it reached 914.
- **Smaller weights cost some quality.** On SmolLM2-135M, perplexity (lower is better) rose 1.0% with
  8-bit weights and 20.5% with 4-bit.

Against llama.cpp's CPU build, using the same SmolLM2-135M files and 12 threads:

| Tokens per second          |   tinyLLM | llama.cpp |
| -------------------------- | --------: | --------: |
| Generation, full precision |   **182** |       149 |
| Generation, 8-bit          |   **475** |       356 |
| Generation, 4-bit          |   **607** |       424 |
| Prompt, full precision     |     2,955 | **3,350** |
| Prompt, 8-bit              | **2,529** |     2,043 |
| Prompt, 4-bit              |     2,298 | **3,202** |

This is one small model on one laptop (Intel Core Ultra X7 358H). llama.cpp supports far more models
and hardware, and other combinations may rank differently.

## What I learned

**Readable output proves very little.** A model with two matrices swapped can still write plausible
sentences, so I tested each step instead of reading the text. One planted bug was invisible on the
15-million-parameter model and only showed up on the smallest one, which uses a feature the larger
model doesn't.

**Find out why a test fails before loosening it.** One step missed its error limit, but PyTorch missed
the same limit against a more precise version of itself. The measurement was wrong, not the code.

**Profile before optimizing.** At first tinyLLM ran well behind llama.cpp, and I expected the matrix
code to be the reason. The profile showed attention taking 38% of the time on full-precision prompts
for very little arithmetic, so I fixed that first.

**One coincidence isn't a cause.** When speeds dropped, I blamed the laptop's battery and made the
benchmarks refuse to run on it. Later it ran slowly while plugged in and at full speed on battery. The
benchmarks now measure memory bandwidth before and after each run, which shows the slowdown directly. I
still don't know the real cause.
