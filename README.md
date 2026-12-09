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

