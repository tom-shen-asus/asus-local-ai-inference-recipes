# ASUS Local AI 實測數據

ASUS 自行量測的本機 AI 模型效能，依硬體、記憶體、模型查詢。用 GitHub Pages 發布 `docs/` 資料夾。

## 檔案結構

```
docs/
├── index.html          ← 不用改
├── .nojekyll
├── assets/
│   ├── style.css
│   └── app.js
└── data/
    ├── index.json      ← 列出有哪些硬體檔
    └── gr1x.json       ← 一台硬體一個檔
```

## 新增一台硬體（例如 GX10）

1. 複製 `docs/data/gr1x.json` 成 `docs/data/gx10.json`，把內容換成 GX10 的量測結果：

   ```json
   {
     "id": "gx10",
     "name": "ASUS GX10",
     "configs": [
       {
         "memory_gb": 128,
         "environment": { "platform": "…", "os": "…", "driver": "…", "cuda": "…" },
         "measured": "2026-12-15",
         "benchmarks": { "decode": "…", "prefill": "…", "e2e": "…" },
         "results": [
           {
             "model": "LFM3-1.7B",
             "recipe": "q4-k-m",
             "backend": "llama.cpp",
             "backend_version": "b11946",
             "decode_tps": 0,
             "prefill_tps": 0,
             "e2e_s": 0,
             "status": "完成",
             "note": "選填，會顯示在結果下方"
           }
         ]
       }
     ]
   }
   ```

2. 把檔名加進 `docs/data/index.json`：

   ```json
   { "hardware": ["gr1x.json", "gx10.json"] }
   ```

3. `git add .`、`git commit`、`git push`。約一分鐘後，網頁的「硬體」選單會多出 GX10。

同一台硬體有多種記憶體設定時，在 `configs` 陣列裡多放一筆不同 `memory_gb` 的資料即可。

## 在本機預覽

瀏覽器不允許直接開檔案時讀 JSON，要先起一個本機伺服器：

```bash
cd docs
python3 -m http.server 8000
```

然後開 `http://localhost:8000`。

## 指令的來源

每個模型的下載、啟動、測試指令（`gr1x.json` 裡的 `commands` 欄位）取自 NVIDIA/local-ai-inference-recipes 的 `catalog.json`（Apache-2.0）。
來源、版權聲明與修改說明寫在 `THIRD_PARTY_NOTICES.md`，授權全文在 `LICENSES/`。這兩個檔案請保留在倉庫裡。

新增硬體時，`commands` 是選填欄位；沒有這個欄位的模型不會顯示指令區塊。格式：

```json
"commands": [
  { "label": "Launch", "instructions": "說明文字（選填）", "command": "llama-server.exe …", "open": true }
]
```

## 其他選填欄位

**右上角的參考連結**（Home 左邊）：寫在每個硬體檔最外層的 `reference`，會跟著選到的硬體切換。

```json
"reference": {
  "label": "NVIDIA RTX Spark recipes",
  "url": "https://nvidia.github.io/local-ai-inference-recipes/hardware/rtx-spark/index.html"
}
```

GX10 請改成：

```json
"reference": {
  "label": "NVIDIA DGX Spark recipes",
  "url": "https://nvidia.github.io/local-ai-inference-recipes/hardware/dgx-spark/index.html"
}
```

**Recipe details**：每個模型的 `details`。沒有值的欄位會顯示空白。

```json
"details": {
  "execution": "Native",
  "backend_min_version": "b11229",
  "peak_gpu_memory_gb": null,
  "checkpoint": { "label": "hf: 檔名.gguf", "url": "https://huggingface.co/…" },
  "draft_model": { "label": "hf: 檔名.gguf", "url": "https://huggingface.co/…" },
  "speculative_decoding": "DFlash",
  "concurrency": 1,
  "served_model": "unsloth/…-GGUF",
  "port": 9931,
  "notes": "可以用 [文字](https://…) 寫連結",
  "recipe_id": "…"
}
```

量到 Peak GPU Memory 之後，把 `peak_gpu_memory_gb` 從 `null` 改成數字（例如 `36`）就會顯示。

**量測指令**（AIPerf、AgentPerf）：每個模型的 `benchmark_commands`，會顯示在 Measured performance 底下。一個區塊可以有多個步驟：

```json
"benchmark_commands": [
  {
    "label": "AA-AgentPerf-local",
    "summary": "標題下方的一行說明",
    "instructions": "說明文字，可以用 [文字](https://…) 寫連結",
    "notice": "灰色的提醒文字（選填）",
    "steps": [
      { "label": "1. Set up …", "command": "…" },
      { "label": "2. Run …", "command": "…" }
    ]
  }
]
```

Decode、Prefill 用 AIPerf 0.12.0 跑 SPEED-Bench Qualitative Coding（89 個 request，另有 1 個 warm-up），取 `active_decode_throughput.avg` 與 `active_prefill_throughput.avg`。

每個模型的 AgentPerf 執行指令都帶 `--tool-choice none`。Muse-Glimmer-30B 照這樣跑會失敗，E2E 是伺服器另外加上 `--skip-chat-parsing` 後量到的參考值，說明寫在該模型的 `note`。

Qwen4-35B-A3B 是用官方 2026-12-14 版的 recipe 量的，官方之後已改版，所以這兩筆沒有 `commands` 和 `benchmark_commands`。

**See our top pick 按鈕**：寫在每組設定的 `top_pick`，指定推薦的模型（`model`）和 recipe（`recipe`，同一個模型只有一筆時可以省略）。

```json
"top_pick": { "model": "Qwen3.8-Flash-Next", "recipe": "78gb/iq4-xs/vision-mtp" }
```

選到其他模型時，硬體名稱下方會出現「See our top pick」，按下去跳到這個模型；模型選單裡它會標上 (Recommended)。沒有 `top_pick` 就不顯示按鈕。

**Dataset 那一行**：寫在每組設定的 `dataset`（`label` 和 `url`）。

