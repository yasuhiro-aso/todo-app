# TODO Manager

これは [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app) を使用して作成された [Next.js](https://nextjs.org) プロジェクトです。

## 概要

TODO Managerは、モダンでレスポンシブなTODO管理アプリケーションです。ローカルストレージを使用してデータを管理し、以下の機能を提供します：

- TODOアイテムの追加・編集・削除・完了切り替え
- 優先度設定（高・中・低）
- 期限日設定と期限切れの表示
- カテゴリ/タグ機能
- 検索・フィルタリング機能（テキスト検索、優先度、ステータス）

## 技術スタック

- **フレームワーク**: Next.js 16
- **言語**: TypeScript
- **スタイリング**: TailwindCSS
- **アイコン**: Lucide React
- **データ保存**: ローカルストレージ（ブラウザのlocalStorage）

## 開始方法

開発サーバーを起動します：

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いて結果を確認してください。

`app/page.tsx` を編集することでページを編集できます。ファイルを編集するとページが自動的に更新されます。

## データベース管理

このアプリケーションはPrismaとSQLiteを使用してデータを管理しています。データベースの内容を確認・編集するにはPrisma Studioを使用します。

### Prisma Studioの起動

```bash
npx prisma studio
```

ブラウザで [http://localhost:5555](http://localhost:5555) が自動的に開きます。

### Prisma Studioでできること

- **Userテーブル**: 登録ユーザーの一覧・追加・編集・削除
- **Categoryテーブル**: カテゴリの一覧・追加・編集・削除
- **Todoテーブル**: TODOの一覧・追加・編集・削除
- **リレーションの確認**: ユーザーとTODO、TODOとカテゴリの関連を視覚的に確認

### その他のデータベースコマンド

```bash
# マイグレーション履歴の確認
npx prisma migrate status

# Prisma Clientの再生成
npx prisma generate

# 新しいマイグレーションの作成
npx prisma migrate dev --name <migration-name>
```

このプロジェクトは [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) を使用して、Vercelの新しいフォントファミリーである [Geist](https://vercel.com/font) を自動的に最適化して読み込みます。

## 詳細

Next.jsについて詳しく知るには、以下のリソースを確認してください：

- [Next.js ドキュメント](https://nextjs.org/docs) - Next.jsの機能とAPIについて学習
- [Learn Next.js](https://nextjs.org/learn) - インタラクティブなNext.jsチュートリアル

[Next.js GitHub リポジトリ](https://github.com/vercel/next.js) を確認することもできます - フィードバックと貢献を歓迎します！

## Vercelにデプロイ

Next.jsアプリをデプロイする最も簡単な方法は、Next.jsの作成者による [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) を使用することです。

詳細については、[Next.js デプロイメントドキュメント](https://nextjs.org/docs/app/building-your-application/deploying) を確認してください。
