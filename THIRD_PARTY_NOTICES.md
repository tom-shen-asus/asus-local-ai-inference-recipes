# Third-party notices

## NVIDIA/local-ai-inference-recipes

The setup, launch, and test commands shown on this site (the `commands` fields in
`docs/data/gr1x.json`, including their labels and instructions) and the recipe
metadata under Recipe details (the `details` fields: execution, backend minimum
version, checkpoint and draft model links, speculative decoding, concurrency,
served model, port, notes, recipe ID) are taken from
`catalog.json` in <https://github.com/NVIDIA/local-ai-inference-recipes>
at commit `acef2a320c22eb3e1b530e5315253c0dc8932d25` (2026-12-05).

- Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
- Licensed under the Apache License, Version 2.0. A copy of the license as
  distributed by NVIDIA is in `LICENSES/NVIDIA-local-ai-inference-recipes-LICENSE.txt`.
- Changes: only the data for the twelve RTX Spark / Windows / llama.cpp recipes
  listed on this site was extracted, and it was restructured into this site's
  JSON format. The command text and notes are unchanged. Peak GPU memory was not
  carried over.

## Benchmark tools

The benchmark scripts under Measured performance (the `benchmark_commands` fields) were
written for this site. They download and run third-party tools at run time and do not
redistribute them:

- `speed_bench.py` from <https://github.com/ggml-org/llama.cpp>, at the commit pinned in each script.
- The SPEED-Bench dataset, <https://huggingface.co/datasets/nvidia/SPEED-Bench>.
- AA-AgentPerf-local, <https://github.com/ArtificialAnalysis/aa-agentperf-local>, at the commit pinned in each script.

Each is owned by its respective maintainers and subject to its own license terms.

Everything else on this site, including all performance results, was produced by ASUS.
This site is not affiliated with or endorsed by NVIDIA.
