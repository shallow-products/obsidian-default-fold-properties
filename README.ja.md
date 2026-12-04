# Obsidian Default Fold Properties

[English](./README.md) | **日本語**

ノートを開いたときに、フロントマター（プロパティ）を最初から折りたたんだ状態で表示するObsidianプラグインです。表示のずれ（レイアウトシフト）は起きません。

---

## ✨ 機能

- **プロパティを最初から折りたたむ**: ノートを開くと、プロパティ（YAMLフロントマター）が折りたたまれた状態で表示され、本文をすっきり読めます。
- **表示のずれゼロ（CLS = 0）**: Obsidianが描画する前に開閉状態を決めるため、ノートは最初の瞬間から閉じた状態で表示されます。一度開いてから閉じるようなアニメーションやちらつきはありません。
- **2つのモード**:
  - **Remember state（初期値は折りたたみ）** *（デフォルト）*: 最初は折りたたまれます。ノートごとに手で開いた場合は、その状態を覚えていて、次に開いたときも開いたまま表示します。
  - **Always fold**: 以前に開いていたかどうかに関係なく、毎回折りたたんだ状態で開きます。
- **開閉状態のリセット**: **Reset all fold states** で、このプラグインが保存したプロパティの開閉状態だけを消せます。見出しやリストの折りたたみには影響しません。いつでもObsidian本来の挙動に戻せます。
- **外部への通信なし**: Obsidianの標準APIだけで、オフラインで動作します。利用状況の送信やバックグラウンドの通信は行いません。

---

## ⚙️ 設定

**設定** → **Default Fold Properties** を開きます。

| 設定 | 選択肢 / 操作 | 説明 |
| :--- | :--- | :--- |
| **Fold behavior** | `Remember state (default folded)` / `Always fold` | 手で開いた状態を覚えるか、毎回折りたたむかを選びます。 |
| **Reset all fold states** | `Reset fold states`（ボタン） | 保存されているプロパティの開閉状態だけを消します。見出しやリストの折りたたみはそのまま残ります。 |

---

## 🚀 インストール

### BRAT（Beta Reviewers Auto-update Tester）を使う
1. Obsidianに [BRATプラグイン](https://github.com/TfTHacker/obsidian42-brat) をインストールします。
2. BRATの設定で、ベータ版プラグインとして `shallow-products/obsidian-default-fold-properties` を追加します。
3. コミュニティプラグインで **Default Fold Properties** を有効にします。

### 手動でインストールする
1. [最新リリース](https://github.com/shallow-products/obsidian-default-fold-properties/releases/latest) から `main.js`、`manifest.json`、`styles.css` をダウンロードします。
2. `<vault>/.obsidian/plugins/` の中に `default-fold-properties` という名前のフォルダを作ります。
3. ダウンロードしたファイルをそのフォルダに入れます。
4. Obsidianを再読み込みし、**設定** → **コミュニティプラグイン** でプラグインを有効にします。

---

## 🛠️ 開発

ビルド、テスト、E2Eテストの手順は [英語版README](./README.md#️-development) を参照してください。

---

## 📄 ライセンス

[0-BSD](./LICENSE)
