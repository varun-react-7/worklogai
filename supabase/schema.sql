-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users Table (Extends Supabase Auth)
create table public.users (
  id uuid references auth.users not null primary key,
  email text,
  name text,
  role text default 'employee' check (role in ('employee', 'manager', 'admin')),
  slack_webhook_url text, -- Each user can have their own webhook or use a global one
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- EOD Reports Table
create table public.eod_reports (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) not null,
  today_tasks text not null,
  tomorrow_tasks text not null,
  ai_generated_report text,
  sent_to_slack boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.users enable row level security;
alter table public.eod_reports enable row level security;

-- Policies for Users Table
-- Users can view their own profile
create policy "Users can view own profile" on public.users
  for select using (auth.uid() = id);

-- Users can update their own profile
create policy "Users can update own profile" on public.users
  for update using (auth.uid() = id);

-- Admins/Managers can view all profiles
create policy "Admins/Managers can view all profiles" on public.users
  for select using (
    exists (
      select 1 from public.users where id = auth.uid() and role in ('admin', 'manager')
    )
  );

-- Policies for EOD Reports Table
-- Users can view their own reports
create policy "Users can view own reports" on public.eod_reports
  for select using (auth.uid() = user_id);

-- Users can insert their own reports
create policy "Users can insert own reports" on public.eod_reports
  for insert with check (auth.uid() = user_id);

-- Admins/Managers can view all reports
create policy "Admins/Managers can view all reports" on public.eod_reports
  for select using (
    exists (
      select 1 from public.users where id = auth.uid() and role in ('admin', 'manager')
    )
  );

-- Trigger to create user profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'name', 'employee');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Edge Function Logic stored as comments or separate file, but here is the idea for Slack:
-- 1. Create a function 'send-to-slack'
-- 2. It accepts { webhookUrl, message }
-- 3. It fetches the webhookUrl with the message body.
