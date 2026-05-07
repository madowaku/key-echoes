# Key Echoes コンセプト仕様書ラフ

## 1. 概要

**Key Echoes** は、キーボード入力を「音」「光」「波紋」「残響」として可視化・音響化するデスクトップ常駐アプリ。

ユーザーがキーを押すたびに、画面上または小さな常駐ウィンドウ内に、音の粒・ネオンの軌跡・星座・波紋のような反応が生まれる。

単なるキー入力ログではなく、
**タイピングそのものを気持ちよくするアプリ**。

## 2. 一言コンセプト

> Every keystroke leaves an echo.
> すべての打鍵に、残響を。

日本語サブコピー案：

> キーを押すたび、音と光が残る。
> あなたのタイピングを、小さな演奏に変える。

## 3. 目指す体験

Keycap Animals が「キーへの愛着・キャラクター育成」なら、Key Echoes はよりクールで没入寄り。

```text
Keycap Animals
= かわいい / 動物 / 育成 / 癒し / ぴょこぴょこ

Key Echoes
= クール / 音 / 光 / 残響 / 入力感 / 没入
```

Key Echoes の体験価値はこの3つ。

```text
1. 押して気持ちいい
2. 見て気持ちいい
3. 使い続けると自分の入力癖が美しく見える
```

## 4. ターゲット

### メインターゲット

* ゲーマー
* プログラマー
* クリエイター
* タイピングが多い人
* メカニカルキーボード好き
* デスクトップ常駐アプリが好きな人
* 配信・作業動画・SNS映えを楽しむ人

### サブターゲット

* 音楽制作に興味がある人
* キーボード操作を可視化したい人
* 勉強・執筆・コーディングの集中演出が欲しい人

## 5. コア思想

Key Echoes は「ログアプリ」ではなく「入力演出アプリ」。

押したキーを記録すること自体より、
**押した瞬間の気持ちよさ**を優先する。

### 設計原則

```text
1. 反応は速く、短く、気持ちよく
2. 音は邪魔にならない
3. 視覚演出は美しいが主張しすぎない
4. 記録よりも体験を先に置く
5. カスタム性はあるが、初期状態で気持ちいい
```

## 6. アプリ構造

```text
Key Echoes
├─ Sound Engine
│  ├─ Mechanical
│  ├─ Cyber
│  ├─ Pentatonic
│  └─ Fighter Mode
│
├─ Visual Engine
│  ├─ Ripple
│  ├─ Neon Pulse
│  ├─ Constellation
│  └─ Minimal HUD
│
├─ Key Mapping
│  ├─ 通常キー
│  ├─ 修飾キー
│  ├─ ショートカット
│  └─ よく使うキー補正
│
└─ Desktop Shell
   ├─ 常駐
   ├─ トレイ
   ├─ ホットキー
   └─ 設定保存
```

## 7. MVP機能

### MVPで入れるもの

```text
1. グローバルキー入力の検知
2. キーを押すと短い音が鳴る
3. キーを押すと光・波紋・粒子が出る
4. サウンドテーマ切替
5. ビジュアルテーマ切替
6. 音量調整
7. ミュート
8. トレイ常駐
9. 起動時に静かに常駐する設定
```

### MVPで後回しにするもの

```text
- 詳細なキー別サウンド編集
- MIDI出力
- DAW連携
- クラウド同期
- プリセット共有
- 実績・ランキング
- マーケットプレイス
```

## 8. サウンドテーマ

## 8.1 Mechanical

### コンセプト

メカニカルキーボードのような、短く乾いた心地よい打鍵音。

### 音の方向性

```text
- コトッ
- カチャッ
- スコッ
- トクッ
- カチッ
```

### 向いているユーザー

* メカニカルキーボード好き
* 作業中に打鍵感を増やしたい人
* リアルな入力感が好きな人

### 実装イメージ

Web Audio APIで、短いノイズ・クリック・低音成分を組み合わせる。
後から実音サンプルに差し替え可能。

---

## 8.2 Cyber

### コンセプト

サイバー空間でキー入力しているような、電子的で鋭いサウンド。

### 音の方向性

```text
- ピッ
- チリッ
- ビュン
- パルス音
- グリッチ音
```

### 向いているユーザー

* ゲーマー
* 配信者
* SF・サイバーUIが好きな人
* Neon Brainstorm系の世界観が好きな人

### 特殊演出

```text
WASD       → 移動パルス
Space      → ブースト音
Shift      → ダッシュ音
Ctrl       → 低いシステム音
Enter      → 実行音
Backspace  → 巻き戻し/削除音
```

---

## 8.3 Pentatonic

### コンセプト

キー入力が小さな音階になるモード。
よく使うキーは不協和音になりにくい安全な音に割り当てる。

### 音の方向性

```text
- C / D / E / G / A などのペンタトニック
- 短いベル音
- 柔らかいシンセ
- 低音すぎず、高音すぎない
```

### 目的

タイピングが小さな演奏になる。

### 設計ルール

```text
よく使うキー
→ 安定した音

たまに使うキー
→ 少し高め・装飾的な音

特殊キー
→ 効果音
```

---

## 8.4 Fighter Mode

### コンセプト

冗談枠。
タイピングが格ゲーのコンボみたいになるモード。

### 音の方向性

```text
通常キー連打 → ヒット音
Enter        → フィニッシュ音
Backspace    → ガード/キャンセル音
Space        → ジャンプ音
Shift        → ダッシュ音
一定連打     → コンボ音
```

### 注意点

既存格闘ゲームのSEやボイスには寄せすぎない。
完全オリジナルの「架空格闘ゲーム風」にする。

### 表示例

```text
3 HIT
7 HIT
NICE COMBO
INPUT RUSH
FINISH
```

これはネタだけど、SNS映えが強い。

---

## 9. ビジュアルテーマ

## 9.1 Ripple

### コンセプト

キー入力が水面の波紋のように広がる。

### 見た目

```text
- 円形の波紋
- 音に合わせて広がる
- 消えるまで短い
- 落ち着いた暗背景と相性が良い
```

### 特徴

最もミニマル。
作業中でも邪魔になりにくい。

---

## 9.2 Neon Pulse

### コンセプト

キー入力がネオンのパルスとして走る。

### 見た目

```text
- 光の点
- 短い軌跡
- グリッド背景
- サイバーHUD
- 入力時に一瞬だけ発光
```

### 特徴

ゲーマー向けに一番合う。
Cyberサウンドと相性が良い。

---

## 9.3 Constellation

### コンセプト

キーが星になり、入力の組み合わせが星座になる。

### 見た目

```text
- よく使うキーほど明るい星になる
- ショートカット入力で星同士が線でつながる
- Ctrl+C / Ctrl+V などが星の連携になる
- その日の入力が夜空として残る
```

### 特徴

美しい。
Key Echoesの中でも一番「振り返り」に向いている。

### 表現例

```text
Ctrl + S
→ Save Link / 保存の星路

Ctrl + C
→ Copy Trace / 複写の軌跡

Ctrl + V
→ Paste Fall / 貼付の流星
```

---

## 9.4 Minimal HUD

### コンセプト

ゲームUIのように、入力状態を小さく表示する。

### 見た目

```text
- 画面端に小さなHUD
- 直近のキー入力
- コンボ数
- 入力速度
- 現在のモード
```

### 特徴

配信や録画に向いている。
実用性も高い。

## 10. キー分類

キーごとに音と演出の役割を分ける。

| キー種別      | 役割    | 音の方向性          |
| --------- | ----- | -------------- |
| A〜Z       | 基本入力  | 軽い音 / 音階       |
| 数字キー      | 装飾入力  | 高めの粒音          |
| Space     | 大きな入力 | 低め・広がる音        |
| Enter     | 決定    | 強めの完了音         |
| Backspace | 削除    | 吸い込む音 / キャンセル音 |
| Shift     | 加速    | 風・光・ダッシュ       |
| Ctrl      | 制御    | 低め・システム音       |
| Alt       | 変調    | グリッチ・揺らぎ       |
| 矢印キー      | 移動    | 足音・方向パルス       |
| Esc       | 離脱    | 消失音            |

## 11. ショートカット演出

単体キーだけでなく、組み合わせキーを特別扱いする。

### 例

| ショートカット            | 演出           |
| ------------------ | ------------ |
| Ctrl + C           | Copy Echo    |
| Ctrl + V           | Paste Echo   |
| Ctrl + S           | Save Pulse   |
| Ctrl + Z           | Rewind Echo  |
| Ctrl + A           | Full Sweep   |
| Alt + Tab          | Shift Gate   |
| Ctrl + Shift + Esc | System Break |

これにより、単なる打鍵音アプリではなく、
**PC操作そのものを演出するアプリ**になる。

## 12. コンボ設計

連続入力に反応して、演出が少し変化する。

### コンボ条件案

```text
0.8秒以内に連続入力
→ comboCount + 1

1.5秒以上入力なし
→ combo reset
```

### コンボによる変化

```text
5 combo
→ 粒子が少し増える

10 combo
→ 音が少しリッチになる

20 combo
→ 小さなバースト演出

50 combo
→ Constellationテーマなら流星が走る
```

ただし、作業を邪魔しないように控えめにする。

## 13. よく使うキーの扱い

Key Echoesでは、よく使うキーほど「目立つ」だけではなく、
**耳障りになりにくくする**。

### ルール

```text
頻度が高いキー
→ 安定した音
→ 音量控えめ
→ 明るさは上がるが、音は暴れない

頻度が低いキー
→ アクセント音
→ 少し個性的
→ たまに鳴るから印象に残る
```

これがかなり重要。
E、A、S、T、I、O、N などが毎回強い音だと疲れるので、よく押すキーは「馴染む音」にする。

## 14. 設定項目

### 基本設定

```text
- Enabled / Disabled
- Volume
- Sound Theme
- Visual Theme
- Visual Intensity
- Start in Tray
- Launch on Startup
- Show HUD
```

### サウンド設定

```text
- Sound Theme
  - Mechanical
  - Cyber
  - Pentatonic
  - Fighter

- Master Volume
- Key Volume
- Shortcut Volume
- Combo Volume
- Mute Special Keys
```

### ビジュアル設定

```text
- Visual Theme
  - Ripple
  - Neon Pulse
  - Constellation
  - Minimal HUD

- Opacity
- Particle Amount
- Animation Speed
- Show Key Labels
- Show Combo Counter
```

### 安全設定

```text
- Do not record typed text
- Do not display actual letters
- Privacy Mode
- Disable in password fields
- Disable while gaming fullscreen
```

## 15. プライバシー方針

かなり大事。

Key Echoes はグローバルキー入力を扱うので、
「何を入力したかを記録している」と思われると危ない。

### 明示すべき方針

```text
- 入力文字列は保存しない
- パスワードや本文内容は読まない
- 保存するのはキー種別・回数・タイミングなどの統計のみ
- ユーザーがオフにできる
- ローカル完結を基本にする
```

### UIコピー案

> Key Echoes does not store what you type.
> It only reacts to key events locally.

日本語：

> Key Echoes は、入力内容を保存しません。
> ローカル上でキー入力に反応するだけです。

## 16. 技術構成案

### 推奨

```text
Tauri + React + TypeScript
```

### 理由

```text
- 常駐アプリにしやすい
- トレイ対応しやすい
- 軽量
- Reactで設定UIを作りやすい
- Web Audio APIを使える
- 既存のCat Watch / Sticky Critters 系の知見を活かせる
```

### 構成案

```text
src/
├─ app/
│  ├─ App.tsx
│  ├─ settings/
│  └─ hud/
│
├─ sound/
│  ├─ audioEngine.ts
│  ├─ themes/
│  │  ├─ mechanical.ts
│  │  ├─ cyber.ts
│  │  ├─ pentatonic.ts
│  │  └─ fighter.ts
│  └─ keyFrequency.ts
│
├─ visual/
│  ├─ visualEngine.ts
│  ├─ themes/
│  │  ├─ ripple.ts
│  │  ├─ neonPulse.ts
│  │  ├─ constellation.ts
│  │  └─ minimalHud.ts
│
├─ input/
│  ├─ keyEventTypes.ts
│  ├─ keyClassifier.ts
│  ├─ shortcutDetector.ts
│  └─ comboTracker.ts
│
└─ storage/
   ├─ settingsStore.ts
   └─ statsStore.ts
```

Tauri側：

```text
src-tauri/
├─ src/
│  ├─ main.rs
│  ├─ tray.rs
│  ├─ input_listener.rs
│  └─ commands.rs
```

## 17. MVP画面

### メイン画面

```text
Key Echoes
Every keystroke leaves an echo.

[ Enabled ON/OFF ]

Sound
[ Mechanical ▼ ]

Visual
[ Neon Pulse ▼ ]

Volume
[ ----●----- ]

Visual Intensity
[ ---●------ ]

[ Open HUD ]
[ Start in Tray ]
```

### HUD画面

```text
┌──────────────────────┐
│ KEY ECHOES           │
│ Mode: Cyber / Neon   │
│ Combo: 12            │
│ Last: Space          │
└──────────────────────┘
```

### Constellation画面

```text
今日の入力の星図
- 一番明るい星：E
- よく繋がった星路：Ctrl + S
- 今日の流星：Enter
```

## 18. 初期プリセット

### 18.1 Focus Mechanical

```text
Sound: Mechanical
Visual: Ripple
Volume: 30%
Visual Intensity: 25%
Combo: Off
```

作業用。邪魔にならない。

### 18.2 Neon Gamer

```text
Sound: Cyber
Visual: Neon Pulse
Volume: 45%
Visual Intensity: 60%
Combo: On
```

ゲーマー・配信用。

### 18.3 Typing Music

```text
Sound: Pentatonic
Visual: Constellation
Volume: 35%
Visual Intensity: 45%
Combo: Gentle
```

音階モード。

### 18.4 Desk Dojo

```text
Sound: Fighter
Visual: Minimal HUD
Volume: 50%
Visual Intensity: 65%
Combo: On
```

ネタ・SNS向け。

## 19. 名前・ブランド案

### アプリ名

**Key Echoes**

### サブタイトル案

```text
Typing Soundscape
Keyboard Reactive Sound App
Every keystroke leaves an echo
Turn your typing into light and sound
```

### 日本語コピー案

```text
すべての打鍵に、残響を。
キーを押すたび、音と光が残る。
あなたのタイピングを、小さな演奏に変える。
キーボードが、少しだけ楽器になる。
```

## 20. Keycap Animalsとの関係

直接つなげすぎない方がよい。

ただし、内部的には共通エンジンを使える。

```text
共通化できるもの
- グローバルキー入力検知
- キー頻度集計
- トレイ常駐
- 設定保存
- 音声エンジン
- ホットキー
```

ブランドは分ける。

```text
Keycap Animals
→ かわいいキーキャラ育成

Key Echoes
→ クールなキー入力音響・可視化
```

後から「Keycap AnimalsにもSound Labとして一部逆輸入」は可能。

## 21. 最初の実装優先順位

### Phase 1: 入力と音

```text
- Tauriアプリ作成
- グローバルキー入力検知
- Web Audio APIで音を鳴らす
- Mechanical / Cyber / Pentatonic の3テーマ
- 音量調整
```

### Phase 2: 視覚反応

```text
- 小さなHUD
- Rippleテーマ
- Neon Pulseテーマ
- 直近キー表示
- 表示ON/OFF
```

### Phase 3: 常駐アプリ化

```text
- トレイ対応
- 起動時設定
- ミュート
- 設定保存
- ホットキーで表示/非表示
```

### Phase 4: Constellation

```text
- キー頻度を星の明るさに反映
- ショートカットを線でつなぐ
- 今日の星図表示
```

### Phase 5: ネタと拡張

```text
- Fighter Mode
- コンボ表示
- プリセット
- SNS投稿用スクリーンショット
```

## 22. 成功条件

MVP時点では、便利さよりも「気持ちよさ」で判断する。

### 成功条件

```text
1. キーを押してから音が鳴るまでの遅延が少ない
2. 音が長すぎず疲れない
3. 10分使っても邪魔にならない
4. モードを切り替える楽しさがある
5. SNSで見せたくなる画面がある
```

## 23. 最重要判断

Key Echoesは、**機能が多いアプリ**にしすぎない方が良い。

最初はこれだけでいい。

> キーを押す。
> 音が鳴る。
> 光が残る。
> 気持ちいい。

この芯が強ければ、後から Constellation、Fighter、MIDI、プリセット共有に広げられる。

## 24. Codex / AI Studio に渡す時の短い要約

```text
Key Echoes is a lightweight Tauri + React desktop app that reacts to global keyboard input with short sound effects and visual echoes. It should run quietly in the tray, allow users to toggle sound/visual themes, and prioritize low latency, privacy, and a satisfying typing feel.

MVP scope:
- Global key detection
- Sound themes: Mechanical, Cyber, Pentatonic
- Visual themes: Ripple, Neon Pulse
- Volume and mute controls
- Tray support
- Local settings persistence
- No typed text storage, only local key events/statistics
```

これはかなり作る価値あります。
Keycap Animalsの「かわいさ」とは別軸で、**ゲーマー・作業者・配信者に刺さる“入力気持ちよさアプリ”**として立てられます。
