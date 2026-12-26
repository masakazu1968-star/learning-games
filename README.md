# learning-games

遊びながら学べる、1ファイルのHTMLゲーム集です。インストール不要で、ブラウザで開くだけで遊べます。

| ゲーム | 内容 | フォルダ |
|---|---|---|
| 世界一周すごろく | 歴史シナリオ12種で、国の位置・遺産・観光地・都市名を覚える | [world-tour](world-tour/) |
| 戦国国盗り絵巻 | （準備中） | sengoku/ |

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

## 出典・ライセンス
- 世界地図: [world-atlas](https://github.com/topojson/world-atlas)（[Natural Earth](https://www.naturalearthdata.com/) のパブリックドメインのデータ）
- 歴史の内容は、一般的な史料と百科事典を参考にしています。学習用の簡略化を含みます。
- コード: MIT License
