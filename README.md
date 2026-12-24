# 大考英文字島｜Level 1–6

以大考中心 Level 1–6 單字為範圍的英文學習網站。Phase 1 已完成可直接用瀏覽器開啟的學習骨架：3D 群島總覽、2.5D 關卡舞台、6 秒快測、待加強單字教學、完整版單字庫、外部詞庫匯入與 localStorage 學習紀錄。

## 快速開始

### 直接開啟

在檔案總管中雙擊 `index.html`，以 `file://` 開啟即可。專案沒有建置流程，也不需要套件管理器。

```text
ceec-level-islands/
└── index.html
```

### 使用本機靜態伺服器（選用）

若瀏覽器對 `file://` 的 localStorage 或檔案匯入有較嚴格限制，可在專案資料夾啟動任一靜態伺服器，例如：

```powershell
python -m http.server 8765
```

再開啟 `http://127.0.0.1:8765/`。

> Three.js 已放在 `vendor/three.min.js`，不需要連線 CDN。若 WebGL 無法啟動，總覽會自動切換成可點選的 2D 級別卡片，學習功能不受影響。

## 主要功能

### 3D 群島總覽

- 六座對應 Level 1–6 的主題島嶼，可拖曳旋轉、滾輪／雙指縮放。
- 島嶼標籤顯示級別、名稱、掌握進度與待加強狀態。
- 點擊島嶼或下方級別卡即可進入 2.5D 關卡。
- WebGL 失敗時自動切換 2D 卡片模式。

### 文法島（12 時態）

- 現在式島、過去式島、未來式島三座 3D 島嶼，每座收錄四種時態：簡單式、進行式、完成式、完成進行式。
- 每種時態包含核心句型公式、講解、重點提示、常見時間詞、12 句例句與 12 題填空練習。
- 例句與填空練習可翻頁；填空支援多個答案（例如 don't / do not）、檢查、看答案、重設與即時計分。
- 內容集中在 `js/data/grammar-content.js`，由 `文法.html` 整理而成。

### 單字遊戲

- 單字島（總覽與關卡）提供「單字遊戲」入口，前往 `games.html`。
- 內含單字大富翁、單字 1010!、單字工坊、鬆餅店風雲等遊戲，使用同一份 Level 1–6 詞庫。

### 主題島 × 3D 旅遊學院

- 主題島的 10 座旅遊情境小島（機場報到、機艙、入境、飯店大廳／客房、餐廳、咖啡廳、超商、捷運月台、街角問路）對應 `travel-academy.html` 的 10 個 3D 關卡。
- 點選小島後，詳情面板的「進入 3D 關卡」會在站內覆蓋層開啟對應關卡；右上角「3D 旅遊學院」可開啟完整關卡選單。
- 關卡包含 3D 場景、單字卡、文法解析、實戰對話與第一／第三人稱視角切換；尚未完成的關卡會顯示「製作中」。
- 關卡頁面使用 CDN（Tailwind、Three.js、OrbitControls），需要網路連線。

### 寫作島（TravelEase 寫作特訓）

- 寫作島由 `writing-studio.html`（TravelEase）提供：3D 島嶼探索、句型／亮點單字寶庫、學測中譯英、作文批改與行前小測驗。
- 從三大島嶼點選「寫作島」進入，或直接開啟 `#/island/writing`。
- 頁面使用 CDN（Tailwind），需要網路連線；Three.js 載入失敗時會自動切換 2D 像素備援畫面。

### 2.5D 關卡舞台

- 每個 Level 有獨立主題色、背景、進度環與待加強摘要。
- 桌機為雙欄配置；手機改為單欄、可垂直捲動，選項尺寸符合觸控操作。
- 固定兩個分頁：
  - **6 秒快測（20 題）**
  - **完整版單字庫**
- 可用底部級別點或左側資訊卡快速切換 Level；「3D 總覽」可返回群島。

### 6 秒快測（20 題）

- 每次 20 題，混合「英選中」與「中選英」。
- 每題使用 `performance.now()` 時間戳獨立倒數 6 秒；切換分頁、開啟說明或詞庫管理時會暫停，回來後從剩餘時間繼續。
- 選項由同 Level 其他單字的釋義／單字隨機組成，正解位置每次洗牌。
- 答對立即進入下一題；答錯或逾時會標記待加強單字，顯示正解後前進。
- 結算顯示答對數、正確率、平均作答時間、待加強清單。
- 待加強單字可進入「單字教學」：單字、詞性、中文意思、例句、音標、朗讀、標記熟悉、AI 記憶提示。
- 「錯題重新測驗」只會出這次答錯／逾時的同批單字，題數依實際錯題數計算。

### 完整版單字庫

- 翻卡查看單字、詞性、音標、中文意思與例句。
- 搜尋、狀態篩選（全部／新單字／學習中／待加強／已掌握）。
- 瀏覽器語音朗讀（使用 `speechSynthesis`，實際聲音依作業系統與瀏覽器而異）。
- 手動標記熟悉／取消熟悉。
- 顯示目前 Level 的掌握進度與各狀態數量。

### 學習紀錄

- 各 Level 分開統計：造訪次數、測驗次數、答題數、答對／答錯／不確定、總作答時間、最佳正確率、待加強與掌握進度。
- 每個單字記錄：看過次數、答對次數、答錯次數、連續答對、狀態、最後作答時間、掌握時間。
- 連續答對 3 次會自動標記為「已掌握」；答錯或逾時會回到「學習中」。
- 測驗歷史保留最近紀錄，供總覽統計使用。
- 詞庫管理面板可匯出進度 JSON、清除學習紀錄、恢復內建詞庫、下載 JSON 範本。

## 匯入外部詞庫

可從「詞庫與紀錄管理」對話框：

1. 選擇或拖放 `.json`、`.csv`、`.tsv` 檔案。
2. 或輸入可公開存取的 JSON／CSV／TSV 網址後按「載入」。
3. 匯入後只會取代檔案中有提供的 Level；缺少的 Level 保留內建詞庫。

### 單字欄位

```text
id, level, word, pos, meaning, example, phonetic
```

`id` 可省略，載入器會自動產生；`level` 必須是 1–6。欄位名稱也接受常見別名，例如 `英文`、`中文`、`詞性`、`例句`、`音標`，或 `english`、`chinese`、`part_of_speech` 等。

### JSON 格式

支援以下形狀：

```json
[
  {
    "id": "L1-able",
    "level": 1,
    "word": "able",
    "pos": "adj.",
    "meaning": "能夠的",
    "example": "She is able to solve the puzzle on her own.",
    "phonetic": "/ˈeɪ.bəl/"
  }
]
```

```json
{
  "name": "我的 Level 1 詞庫",
  "words": [
    { "level": 1, "word": "able", "pos": "adj.", "meaning": "能夠的", "example": "She is able to help.", "phonetic": "/ˈeɪ.bəl/" }
  ]
}
```

```json
{
  "name": "分校詞庫",
  "levels": {
    "1": [
      ["able", "adj.", "能夠的", "She is able to help.", "/ˈeɪ.bəl/"]
    ],
    "3": [
      { "word": "abandon", "pos": "v.", "meaning": "放棄", "example": "They had to abandon the plan.", "phonetic": "/əˈbæn.dən/" }
    ]
  }
}
```

也接受以 Level 編號為 key 的物件：

```json
{
  "1": [ /* words */ ],
  "2": [ /* words */ ]
}
```

### CSV／TSV 格式

第一列為欄位名稱，逗號或 Tab 分隔。含逗號的例句請用雙引號包住。

```csv
level,word,pos,meaning,example,phonetic
1,able,adj.,能夠的,"She is able to help, even under pressure.",/ˈeɪ.bəl/
```

```tsv
level	word	pos	meaning	example	phonetic
2	daily	adj.	每日的	This is a daily routine.	/ˈdeɪ.li/
```

載入時會略過缺少 Level、單字或意思的資料，並在對話框中顯示警告摘要。

## localStorage 鍵值

| Key | 內容 |
| --- | --- |
| `ceec.archipelago.state.v1` | 各 Level 統計、單字狀態、測驗歷史、時間戳 |
| `ceec.archipelago.vocab.v1` | 外部匯入詞庫；使用內建詞庫時不寫入 |
| `ceec.archipelago.ai.v1` | Phase 1 本地記憶提示快取 |

若瀏覽器停用或封鎖 localStorage，網站會改用本次工作階段的記憶體狀態，畫面右下會顯示「僅本次工作階段」。重新整理後紀錄不會保留。

## Phase 1／Phase 2 邊界

### Phase 1（目前）

- AI 提示由 `js/ai/assistant.js` 以 deterministic 本地規則產生，並快取在 localStorage。
- AI 只在使用者主動按「AI 記憶提示」時執行；**6 秒倒數期間不會呼叫 AI**。
- 尚未接入遠端 API、WebGPU 或 WASM 推論。
- 沒有後端、帳號、雲端同步；所有資料留在瀏覽器。

### Phase 2 預留

- `CEEC.Assistant.requestHint()` 已維持非同步介面，之後可替換成遠端 API、瀏覽器內推論或 WebGPU/WASM 模型，不需要改動單字教學 UI。
- 後續可加入更多單字、文法、對話型小遊戲與更完整的學習分析。
- 若要接遠端服務，需另外處理 API 金鑰、CORS、隱私與離線降級。

## 專案結構

```text
ceec-level-islands/
├── index.html
├── travel-academy.html   # 10 站 3D 旅遊英語關卡（主題島使用）
├── writing-studio.html   # 寫作島 TravelEase 寫作特訓
├── games.html
├── README.md
├── css/
│   ├── base.css
│   ├── overview.css
│   ├── stage.css
│   ├── quiz.css
│   └── library.css
├── js/
│   ├── app.js              # 啟動、hash routing、對話框、詞庫管理
│   ├── core/
│   │   ├── config.js       # Level 定義、顏色、測驗設定、storage keys
│   │   ├── errors.js       # 全域錯誤捕捉與診斷 UI
│   │   ├── store.js        # localStorage 狀態與學習統計
│   │   └── utils.js
│   ├── data/
│   │   ├── sample-vocab.js # 內建 120 字備援詞庫（每 Level 20 字）
│   │   ├── vocab-7000.js   # 大考中心 7000 單（6544 字，單字島主要詞庫）
│   │   ├── grammar-content.js # 文法島 12 時態內容（講解、例句、填空）
│   │   └── vocab-loader.js # JSON/CSV/TSV 解析、驗證、合併、持久化
│   ├── ai/
│   │   └── assistant.js    # Phase 1 本地記憶提示
│   ├── ui/
│   │   └── toast.js        # Toast 與確認對話框
│   ├── world/
│   │   ├── scene.js        # Three.js 群島場景與自訂控制
│   │   └── overview.js     # 總覽、級別 dock、2D fallback
│   └── level/
│       ├── stage.js        # 2.5D 舞台、分頁、級別切換、視差
│       ├── quiz.js         # 6 秒快測、結算、待加強教學、錯題重測
│       └── library.js      # 單字庫、搜尋、翻卡、朗讀、掌握標記
└── vendor/
    └── three.min.js        # Three.js r128 UMD
```

## 開發注意事項

- 使用傳統 `<script>` 與 `window.CEEC` 命名空間，沒有 ES module、bundler 或轉譯步驟，確保 `file://` 可直接執行。
- 新增 JS 檔案時，請在 `index.html` 依相依順序加入 `<script>`。
- 時間相關邏輯使用 `performance.now()`；避免改用 `setInterval` 累加，否則分頁切換或裝置休眠會造成倒數失準。
- 修改 UI 時請同時檢查 1440px 桌面與 390px 手機寬度，確保沒有水平溢出。
- 若要在本機快速檢查語法，可使用 `node --check js/app.js`（需自行安裝 Node.js；本專案執行時不需要 Node.js）。
