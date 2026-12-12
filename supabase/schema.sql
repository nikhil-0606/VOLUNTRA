-- VOLUNTRA PostgreSQL / Supabase Schema
-- Run this in your Supabase SQL Editor when connecting a live Supabase project.

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. USERS (Profiles linked to Supabase auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('volunteer', 'organization')),
  full_name text not null,
  email text not null unique,
  phone text,
  location text,
  skills text[] default '{}',
  interests text[] default '{}',
  bio text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. ORGANIZATIONS
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  tagline text default '',
  description text not null,
  email text not null,
  phone text,
  location text not null,
  website text,
  focus_areas text[] default '{}',
  verified boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. OPPORTUNITIES
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  category text not null check (
    category in (
      'Education',
      'Environment',
      'Healthcare',
      'Animal Welfare',
      'Community Development',
      'Food Distribution',
      'Disaster Relief'
    )
  ),
  location text not null,
  event_date date not null,
  event_time text not null,
  duration_hours numeric(4, 1) not null default 3,
  positions_total integer not null check (positions_total > 0),
  positions_available integer not null check (positions_available >= 0),
  short_description text not null,
  full_description text not null,
  requirements text[] default '{}',
  image_url text,
  featured boolean not null default false,
  status text not null default 'open' check (status in ('open', 'closed', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. APPLICATIONS
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  volunteer_id uuid not null references public.users(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'cancelled', 'completed')),
  motivation text default '',
  hours_logged numeric(5, 1) not null default 0,
  applied_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (opportunity_id, volunteer_id)
);

-- 5. VOLUNTEER ACTIVITIES
create table if not exists public.volunteer_activities (
  id uuid primary key default gen_random_uuid(),
  volunteer_id uuid not null references public.users(id) on delete cascade,
  opportunity_id uuid references public.opportunities(id) on delete set null,
  application_id uuid references public.applications(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  title text not null,
  category text not null,
  activity_date date not null,
  hours_completed numeric(5, 1) not null default 0,
  impact_note text default '',
  status text not null default 'upcoming' check (status in ('upcoming', 'completed')),
  created_at timestamptz not null default now()
);

-- Indexes for fast queries
create index if not exists idx_opportunities_category on public.opportunities(category);
create index if not exists idx_opportunities_org on public.opportunities(organization_id);
create index if not exists idx_applications_volunteer on public.applications(volunteer_id);
create index if not exists idx_applications_org on public.applications(organization_id);
create index if not exists idx_activities_volunteer on public.volunteer_activities(volunteer_id);

-- Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.organizations enable row level security;
alter table public.opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.volunteer_activities enable row level security;

-- Users policies
create policy "Users can view own profile" on public.users
  for select using (auth.uid() = id);

create policy "Organizations can view applicant profiles" on public.users
  for select using (
    exists (
      select 1 from public.applications a
      join public.organizations o on o.id = a.organization_id
      where a.volunteer_id = users.id and o.owner_id = auth.uid()
    )
  );

create policy "Users can insert own profile" on public.users
  for insert with check (auth.uid() = id);

create policy "Users can update own profile" on public.users
  for update using (auth.uid() = id);

-- Organizations policies
create policy "Anyone can view organizations" on public.organizations
  for select using (true);

create policy "Authenticated org users can create organizations" on public.organizations
  for insert with check (auth.uid() = owner_id);

create policy "Owners can update their organizations" on public.organizations
  for update using (auth.uid() = owner_id);

-- Opportunities policies
create policy "Anyone can view open opportunities" on public.opportunities
  for select using (true);

create policy "Organization owners can create opportunities" on public.opportunities
  for insert with check (
    exists (
      select 1 from public.organizations o
      where o.id = organization_id and o.owner_id = auth.uid()
    )
  );

create policy "Organization owners can update opportunities" on public.opportunities
  for update using (
    exists (
      select 1 from public.organizations o
      where o.id = organization_id and o.owner_id = auth.uid()
    )
  );

create policy "Organization owners can delete opportunities" on public.opportunities
  for delete using (
    exists (
      select 1 from public.organizations o
      where o.id = organization_id and o.owner_id = auth.uid()
    )
  );

-- Applications policies
create policy "Volunteers view own applications" on public.applications
  for select using (auth.uid() = volunteer_id);

create policy "Organizations view applications for their opportunities" on public.applications
  for select using (
    exists (
      select 1 from public.organizations o
      where o.id = organization_id and o.owner_id = auth.uid()
    )
  );

create policy "Volunteers can submit applications" on public.applications
  for insert with check (auth.uid() = volunteer_id);

create policy "Volunteers can cancel own applications" on public.applications
  for update using (auth.uid() = volunteer_id);

create policy "Organizations can update application status" on public.applications
  for update using (
    exists (
      select 1 from public.organizations o
      where o.id = organization_id and o.owner_id = auth.uid()
    )
  );

-- Volunteer Activities policies
create policy "Volunteers view own activities" on public.volunteer_activities
  for select using (auth.uid() = volunteer_id);

create policy "Organizations manage activities for their opportunities" on public.volunteer_activities
  for all using (
    exists (
      select 1 from public.organizations o
      where o.id = organization_id and o.owner_id = auth.uid()
    )
  );
