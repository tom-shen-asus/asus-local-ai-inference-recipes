# Third-party notices

## NVIDIA/local-ai-inference-recipes

The setup, launch, and test commands shown on this site (the `commands` fields in
`docs/data/gr1x.json`, including their labels and instructions) and the recipe
metadata under Recipe details (the `details` fields: execution, backend minimum
version, checkpoint and draft model links, speculative decoding, concurrency,
served model, port, notes, recipe ID) are taken from
`catalog.json` in <https://github.com/NVIDIA/local-ai-inference-recipes>
at commit `9ba35fd7c76e1fcd09456fdd51e3ee9cd85f2e85` (release v0.78, retrieved 2026-12-18).

- Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
- Licensed under the Apache License, Version 2.0. A copy of the license as
  distributed by NVIDIA is in `LICENSES/NVIDIA-local-ai-inference-recipes-LICENSE.txt`.
- Changes: only the data for the thirteen RTX Spark / Windows / llama.cpp recipes
  that show commands on this site was extracted, and it was restructured into this
  site's JSON format. The command text and notes are unchanged. Peak GPU memory was
  not carried over. The speculative decoding and concurrency values are read from
  each recipe's launch label and launch command.
- The two Qwen4-35B-A3B entries were measured on recipes that are no longer in
  `catalog.json`; they show no commands, and their details were written by ASUS.

## Benchmark tools

The benchmark scripts under Measured performance (the `benchmark_commands` fields) were
written for this site. They download and run third-party tools at run time and do not
redistribute them:

- AIPerf 0.12.0, installed from <https://pypi.org/project/aiperf/0.12.0/>.
- `prepare.py` for SPEED-Bench from <https://github.com/NVIDIA-NeMo/Skills> (`main` branch).
- The SPEED-Bench dataset, <https://huggingface.co/datasets/nvidia/SPEED-Bench>, and its gated source
  <https://huggingface.co/datasets/cais/hle>.
- AA-AgentPerf-local, <https://github.com/ArtificialAnalysis/aa-agentperf-local>, at the commit pinned in each script.

Each is owned by its respective maintainers and subject to its own license terms.

Everything else on this site, including all performance results, was produced by ASUS.
This site is not affiliated with or endorsed by NVIDIA.
