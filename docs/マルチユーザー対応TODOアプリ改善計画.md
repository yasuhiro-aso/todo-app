# マルチユーザー対応TODOアプリ改善計画

この計画は、ローカルネットワーク内での複数ユーザー共有、ユーザーごとのデータ分離、リアルタイム同期、カテゴリ管理の改善、TODOコピー機能、データベース移行を実装するものです。

## 技術スタック

### データベース
- **SQLite**: ファイルベースの軽量データベース、ローカル環境に最適
- **Prisma**: ORMとして使用、型安全なDB操作を実現
- **Better-SQLite3**: SQLiteの同期ラッパー、パフォーマンスが良い

### リアルタイム同期
- **Server-Sent Events (SSE)**: サーバーからクライアントへの一方向通信
  - Next.jsのRoute Handlersで実装可能
  - ローカルネットワーク内では十分な機能
  - WebSocketより実装がシンプル

### 認証・認可
- **NextAuth.js**: 現在の認証機能を拡張
- **ユーザー登録機能**: 新規ユーザーの登録を可能に
- **ユーザーごとのデータ分離**: user_idでフィルタリング

## 実装内容

### 1. データベース移行

#### Prismaスキーマの作成
```prisma
model User {
  id        String   @id @default(cuid())
  username  String   @unique
  password  String
  createdAt DateTime @default(now())
  todos     Todo[]
}

model Category {
  id        String   @id @default(cuid())
  name      String
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  createdAt DateTime @default(now())
  @@unique([name, userId])
}

model Todo {
  id          String    @id @default(cuid())
  title       String
  description String?
  priority    String
  dueDate     DateTime?
  completed   Boolean   @default(false)
  categories  Category[]
  userId      String
  user        User      @relation(fields: [userId], references: [id])
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

#### Prismaクライアントの設定
- Prismaのインストール
- データベースの初期化
- マイグレーションの実行

### 2. ユーザー管理機能の拡張

#### ユーザー登録機能
- `app/register/page.tsx`: ユーザー登録画面の作成
- `app/api/auth/[...nextauth]/route.ts`: ユーザー登録ロジックの追加
- パスワードハッシュ化機能の再利用

#### ユーザーごとのデータ分離
- 全てのDB操作でuser_idを含める
- ログインユーザーのTODOのみを取得
- カテゴリもユーザーごとに管理

### 3. リアルタイム同期機能

#### SSEエンドポイントの作成
- `app/api/sse/route.ts`: SSEエンドポイントの実装
- クライアントに変更を通知

#### クライアント側のイベントリスナー
- `useEffect`でSSE接続を確立
- TODOの変更時に再取得
- 接続切断時の再接続ロジック

#### トリガー
- TODOの作成・更新・削除時にイベントを発行
- 全接続中のクライアントに通知

### 4. カテゴリ管理の改善

#### カテゴリテーブルの活用
- 過去に使用したカテゴリをDBに保存
- ユーザーごとのカテゴリ履歴を管理

#### カテゴリ選択UIの改善
- `components/category-selector.tsx`: 新規コンポーネント
- プルダウンまたはオートコンプリートで選択
- 新規カテゴリの追加も可能

#### TodoFormの更新
- カテゴリ入力をカテゴリセレクターに置き換え
- 既存カテゴリの選択と新規追加の両方をサポート

### 5. TODOコピー機能

#### コピーUIの追加
- `todo-item-card.tsx`にコピーボタンを追加
- `Copy`アイコン（lucide-react）

#### コピー処理
- 既存TODOのデータをコピー
- 新しいIDと作成日時を生成
- 完了状態はリセット
- フォームを開いて編集可能に

### 6. APIエンドポイントの作成

#### CRUD API
- `app/api/todos/route.ts`: TODO一覧・作成
- `app/api/todos/[id]/route.ts`: TODO更新・削除
- `app/api/categories/route.ts`: カテゴリ一覧・作成

#### バリデーション
- Zodによる入力バリデーション
- エラーハンドリング

### 7. フロントエンドの更新

#### storage.tsの置き換え
- ローカルストレージからAPI呼び出しに変更
- APIクライアント関数の作成

#### コンポーネントの更新
- 全てのデータ操作をAPI経由に変更
- ローディング状態の表示
- エラー状態の表示

## 実装順序

1. データベース移行（Prisma設定、スキーマ作成、マイグレーション）
2. APIエンドポイントの作成（TODO、カテゴリ）
3. ユーザー登録機能の実装
4. フロントエンドのAPI移行（storage.ts置き換え）
5. カテゴリ管理の改善（カテゴリセレクター）
6. TODOコピー機能の実装
7. リアルタイム同期（SSE実装）
8. テストと調整

## 注意事項

- SQLiteはファイルベースなので、同時書き込みの制限がある
- 大規模な同時アクセスには適さないが、ローカルネットワークの小規模使用では問題ない
- SSEはHTTP/1.1の制限があるが、ローカルネットワークでは十分
- ユーザー登録機能の実装により、セキュリティ要件が変わる可能性がある
