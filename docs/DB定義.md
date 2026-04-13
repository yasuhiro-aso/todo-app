# TODO管理アプリ データベース定義

## 概要

このドキュメントは、マルチユーザー対応TODO管理アプリのデータベース定義を記述したものです。

---

## Prismaスキーマ

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id        String     @id @default(cuid())
  username  String     @unique
  password  String
  createdAt DateTime   @default(now())
  todos     Todo[]
  categories Category[]
}

model Category {
  id        String   @id @default(cuid())
  name      String
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  createdAt DateTime @default(now())
  todos     Todo[]   @relation("TodoCategories")
  @@unique([name, userId])
}

model Todo {
  id          String     @id @default(cuid())
  title       String
  description String?
  priority    String
  dueDate     DateTime?
  completed   Boolean    @default(false)
  categories  Category[] @relation("TodoCategories")
  userId      String
  user        User       @relation(fields: [userId], references: [id])
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}
```

---

## テーブル詳細

### Userテーブル
ユーザー情報を管理するテーブル。

| カラム名 | 型 | 説明 | 制約 |
|---------|------|------|------|
| id | String | ユーザーID（CUID） | PRIMARY KEY |
| username | String | ユーザー名 | UNIQUE |
| password | String | ハッシュ化されたパスワード | NOT NULL |
| createdAt | DateTime | 作成日時 | DEFAULT now() |

**リレーション:**
- `todos`: 1対多（1ユーザーは複数のTODOを持つ）
- `categories`: 1対多（1ユーザーは複数のカテゴリを持つ）

---

### Categoryテーブル
カテゴリ情報を管理するテーブル。ユーザーごとに分離されている。

| カラム名 | 型 | 説明 | 制約 |
|---------|------|------|------|
| id | String | カテゴリID（CUID） | PRIMARY KEY |
| name | String | カテゴリ名 | NOT NULL |
| userId | String | 所有者ユーザーID | FOREIGN KEY |
| createdAt | DateTime | 作成日時 | DEFAULT now() |

**リレーション:**
- `user`: 多対1（複数のカテゴリは1ユーザーに属する）
- `todos`: 多対多（複数のTODOは複数のカテゴリを持つ）

**制約:**
- `@@unique([name, userId])`: ユーザーごとにカテゴリ名は一意

---

### Todoテーブル
TODO情報を管理するテーブル。ユーザーごとに分離されている。

| カラム名 | 型 | 説明 | 制約 |
|---------|------|------|------|
| id | String | TODO ID（CUID） | PRIMARY KEY |
| title | String | タイトル | NOT NULL |
| description | String? | 説明 | NULLABLE |
| priority | String | 優先度（low/medium/high） | NOT NULL |
| dueDate | DateTime? | 期限日 | NULLABLE |
| completed | Boolean | 完了フラグ | DEFAULT false |
| userId | String | 所有者ユーザーID | FOREIGN KEY |
| createdAt | DateTime | 作成日時 | DEFAULT now() |
| updatedAt | DateTime | 更新日時 | 自動更新 |

**リレーション:**
- `user`: 多対1（複数のTODOは1ユーザーに属する）
- `categories`: 多対多（複数のTODOは複数のカテゴリを持つ）

---

## リレーション図

```
User (ユーザー)
├── Todo[] (1:N)
│   └── Category[] (N:M) via TodoCategories
└── Category[] (1:N)
    └── Todo[] (N:M) via TodoCategories
```

---

## データフロー

### ユーザー登録
1. ユーザーが登録フォームに入力
2. `/api/register` でパスワードをハッシュ化
3. Userテーブルに新規レコードを作成
4. セッションを確立

### TODO作成
1. ユーザーがTODOフォームに入力
2. `/api/todos` POSTリクエスト
3. カテゴリが存在しない場合はCategoryテーブルに作成
4. Todoテーブルに新規レコードを作成
5. TodoCategoriesリレーションを確立
6. SSEイベントをブロードキャスト

### TODO更新
1. ユーザーがTODOを編集
2. `/api/todos/[id]` PUTリクエスト
3. Todoテーブルのレコードを更新
4. カテゴリリレーションを更新
5. SSEイベントをブロードキャスト

### TODO削除
1. ユーザーがTODOを削除
2. `/api/todos/[id]` DELETEリクエスト
3. Todoテーブルのレコードを削除
4. リレーションも自動的に削除
5. SSEイベントをブロードキャスト
