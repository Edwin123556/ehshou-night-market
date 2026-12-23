# 餓獸夜市

直式手機塔防遊戲。沿著夜市小路擺攤，把一波波餓獸餵飽，別讓牠們吃光廟口的供品。離線就能玩，沒有廣告，也不收費。

<p><img src="docs/home.png" width="240" alt="首頁"> <img src="docs/play.png" width="240" alt="遊戲畫面"> <img src="docs/book.png" width="240" alt="圖鑑"></p>

## 安裝

下載 [`dist/ehshou-1.0.apk`](dist/ehshou-1.0.apk)，在 Android 8.0 以上的手機點開安裝。只用到震動權限，不連網。

## 玩法

- 點一個攤位，再點路邊的空地就擺好了，也可以直接拖過去。
- 點已經擺好的攤位，可以升級、收攤，或改變先餵誰。
- 四種道具不限次數：紅包、定身、辦桌、補供品。
- 玩到一半離開，下次可以從那一局接著玩。

共 12 關、8 種攤位、9 種餓獸，過關後可以玩該關的無盡模式。

## 資料夾

| 位置 | 內容 |
|---|---|
| `game/` | 遊戲本體。`engine.js` 是規則，`art.js` 是美術，`ui.js` 是操作和畫面 |
| `game/sim.js`、`game/tune.js` | 讓電腦試玩，用來調整難度 |
| `android/` | APK 外殼和打包程式 |
| `dist/` | 安裝檔 |

想在電腦上玩，直接用瀏覽器開 `game/index.html`。

## 重新打包

需要 `aapt`、`dalvik-exchange`、`zipalign`、`apksigner`、JDK 和 Android 23 平台檔（Debian、Ubuntu 可用 apt 安裝）。

```bash
cd android
export KEY=/簽章的位置/sign.jks
export KS_PASS=簽章密碼
./build.sh
```

簽章檔和密碼沒有放在這裡，請自己保管。新版要用同一個簽章，才能直接覆蓋安裝並保留進度。

改過 `game/` 之後，要先執行 `python3 assets.py`，把遊戲和字型重新放進 `android/assets/`。它需要 `fonttools`、`brotli`，以及 npm 上的 `@fontsource` 字型套件。

## 字型

安裝檔內嵌的字型採用 SIL Open Font License，授權全文在 `android/assets/FONT-LICENSES.txt`。
