# Red or Pass - Attention Rehab Game

注意障害のリハビリテーションを目的とした、シンプルかつ効果的なトランプゲームアプリです。
抑制機能（衝動を抑える力）と選択性注意（必要な情報だけに集中する力）のトレーニングに最適化されています。

## 🎮 ゲーム概要

次々と表示されるトランプカードに対し、以下のルールで反応します：

- **赤いカード（♥ ハート / ♦ ダイヤ）**: タップして得点 (+100点)
- **黒いカード（♣ クラブ / ♠ スペード）**: スルー（タップすると減点 -50点）

### 主な機能

- **4つの難易度レベル**:
  - **かんたん**: 中央にゆっくり表示
  - **ふつう**: 中央にランダムなタイミングで表示
  - **むずかしい**: 左右交互に表示
  - **げきむず**: 左右独立してランダムかつ高速に表示
- **カスタマイズ設定**:
  - 制限時間（30秒〜300秒）
  - 音量調整
- **スコア記録**: 難易度ごとの当日最高得点を自動保存
- **PWA対応**: インストールしてオフラインでも動作可能

## 🛠 技術スタック

このプロジェクトは以下の技術を使用して構築されています：

- **Frontend Framework**: [React 19](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Animation**: [Framer Motion](https://www.framer.com/motion/)
- **Routing**: [Wouter](https://github.com/molefrog/wouter)
- **PWA Support**: [Vite PWA Plugin](https://vite-pwa-org.netlify.app/)

## 🚀 開発環境のセットアップ

```bash
# リポジトリのクローン
git clone https://github.com/ameRese/attention_rehab_game.git

# ディレクトリ移動
cd attention_rehab_game

# 依存関係のインストール
pnpm install

# 開発サーバーの起動
pnpm dev
```

## 📱 推奨環境

- iPad（推奨）
- スマートフォン
- PC（Chrome / Safari / Edge 最新版）

## 📄 ライセンス

This project is private and proprietary.
