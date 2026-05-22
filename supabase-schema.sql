-- 応募者テーブル
create table entries (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null unique,
  created_at timestamptz default now()
);

-- 抽選結果テーブル
create table lottery_results (
  id uuid default gen_random_uuid() primary key,
  drawn_at timestamptz default now()
);

-- 当選者テーブル
create table winners (
  id uuid default gen_random_uuid() primary key,
  entry_id uuid references entries(id),
  lottery_id uuid references lottery_results(id),
  created_at timestamptz default now()
);

-- リアルタイム有効化
alter publication supabase_realtime add table entries;
