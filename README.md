# learning-games

遊びながら学べる、1ファイルのHTMLゲーム集です。インストール不要で、ブラウザで開くだけで遊べます。

| ゲーム | 内容 | フォルダ |
|---|---|---|
| 世界一周すごろく | 歴史シナリオ12種で、国の位置・遺産・観光地・都市名を覚える | [world-tour](world-tour/) |
| 乱世国盗り絵図 | 戦国の大名家を選び、家臣を動かして全国72城の国盗りを進める | [sengoku](sengoku/) |

## 遊び方
- GitHub Pages を有効にすると、`/world-tour/dist/index.html` をURLで遊べます。
- `world-tour/dist/index.html` をダウンロードして、ブラウザで開いても遊べます（オフラインOK）。

## 世界一周すごろく（world-tour）
- 日本から出発し、船・飛行機・電車・タクシー・ヒッチハイク・徒歩で世界を旅するすごろく。CPUと対戦します。
- ローマ帝国、ナポレオン、モンゴル帝国、玄奘三蔵、80日間世界一周など、史実シナリオ12種。
- 到着カード・クイズ・スタンプ帳で、国と都市を覚えます。

### ビルド
```
cd world-tour
npm install        # 地図の再生成が必要なときだけ
node build.mjs     # src/ から dist/index.html を作る
```
- `src/data.js` 国・都市・シナリオ、`src/engine.js` ルールとCPU、`src/ui.js` 画面。
- `tools/mkmap.mjs` が世界地図（`src/map.js`）を生成します。`tools/sim.mjs` はCPU同士のバランス確認用です。

## 乱世国盗り絵図（sengoku）
- 1561年春の日本で47の大名家から1つを選び、季節ごとに出陣・移動・調略・開墾・徴兵・普請・外交を命じます。山城（京）を押さえ、48城を取れば天下統一です。
- URLは `/sengoku/dist/index.html`。iPhoneでは、Safariで開いて「共有」→「ホーム画面に追加」とすると、アプリのように遊べます。
- 対局は遊んでいる端末の中に自動で保存されます。セーブ枠は3つあります。

### ビルド
```
cd sengoku
node build.mjs         # src/ から dist/index.html を作る
node tools/sim.cjs     # 自動対戦でバランスを確認
```
- `src/core.js` 国・大名・家臣のデータとルール、`src/index.tpl.html` 画面、`src/coast.txt` 海岸線（`npm install` のあと `tools/mkcoast.cjs` で再生成）。
- 石高や武将の能力は、史実を参考にしたゲーム用の値です。

## 出典・ライセンス
- 世界地図と日本の海岸線: [world-atlas](https://github.com/topojson/world-atlas)（[Natural Earth](https://www.naturalearthdata.com/) のパブリックドメインのデータ）
- 歴史の内容は、一般的な史料と百科事典を参考にしています。学習用の簡略化を含みます。
- コード: MIT License
