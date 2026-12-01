-- RapidSurety schema. Safe to run repeatedly (scripts/migrate.mjs).
create extension if not exists pgcrypto;

-- Partner agencies that sell through Rapid Surety
create table if not exists agencies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,              -- used in their branded link: /get-quote?agency=<slug>
  contact_name text,
  email text,
  phone text,
  state text,
  license_number text,
  commission_pct numeric(5,2) default 0,  -- share of commission paid to the agency
  status text not null default 'pending' check (status in ('pending','active','suspended')),
  notes text,
  created_at timestamptz not null default now()
);

-- Staff logins: admins (Rapid Surety) and agency users
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text not null,
  password_hash text not null,
  role text not null check (role in ('admin','agency')),
  agency_id uuid references agencies(id),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  last_login_at timestamptz,
  check (role = 'admin' or agency_id is not null)
);

-- Bond customers (businesses). One client can hold many bonds.
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  sms_ok boolean not null default true,
  agency_id uuid references agencies(id),
  created_at timestamptz not null default now()
);
create index if not exists clients_email_idx on clients (lower(email));
create index if not exists clients_phone_idx on clients (phone);

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,                -- short human reference, e.g. RS-7K3Q9
  client_id uuid not null references clients(id),
  agency_id uuid references agencies(id),  -- null = direct Rapid Surety customer
  assigned_to uuid references users(id),
  bond_slug text not null,
  bond_name text not null,
  bond_amount text,
  status text not null default 'submitted' check (status in
    ('submitted','in_review','info_requested','quoted','accepted','paid','issued','filed','declined','withdrawn')),
  data jsonb not null default '{}'::jsonb, -- business, owners, bond details (non-sensitive)
  sensitive bytea,                         -- AES-256-GCM encrypted JSON: SSNs, dates of birth
  source text,                             -- 'website', 'agency-link', 'agency-portal', 'admin'
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists applications_status_idx on applications (status);
create index if not exists applications_agency_idx on applications (agency_id);
create index if not exists applications_client_idx on applications (client_id);

-- Timeline. client_visible events show in the client portal.
create table if not exists events (
  id bigserial primary key,
  application_id uuid not null references applications(id) on delete cascade,
  kind text not null,                      -- status, note, quote_sent, document, filing, message, view_sensitive
  status text,
  body text,
  client_visible boolean not null default false,
  actor_user_id uuid references users(id),
  actor_label text,
  created_at timestamptz not null default now()
);
create index if not exists events_app_idx on events (application_id, created_at);

-- Carrier submissions and the quote options sent to the client
create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  carrier text not null,
  premium_cents integer not null,
  fee_cents integer not null default 0,
  term_months integer not null default 12,
  notes text,
  status text not null default 'draft' check (status in ('draft','sent','accepted','expired','declined')),
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  accepted_at timestamptz
);

-- Documents (bond PDF, signed indemnity, receipts). Stored in the database for now.
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  kind text not null,                      -- bond, indemnity, receipt, power_of_attorney, other
  filename text not null,
  mime text not null,
  size_bytes integer not null,
  content bytea not null,
  client_visible boolean not null default true,
  uploaded_by uuid references users(id),
  created_at timestamptz not null default now()
);

-- Issued bonds and their filing with the obligee
create table if not exists bonds_issued (
  application_id uuid primary key references applications(id) on delete cascade,
  bond_number text,
  carrier text,
  effective_date date,
  expiry_date date,
  filed_with text,                         -- e.g. 'WA L&I'
  filing_method text check (filing_method in ('e-filed','emailed','mailed','client-filed')),
  filed_at timestamptz,
  filing_confirmation text
);

-- Sessions for staff and clients
create table if not exists sessions (
  id text primary key,                     -- sha256 of the cookie token
  user_id uuid references users(id) on delete cascade,
  client_id uuid references clients(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  check ((user_id is null) <> (client_id is null))
);

-- One-time login codes for the client portal
create table if not exists login_codes (
  id bigserial primary key,
  client_id uuid not null references clients(id) on delete cascade,
  code_hash text not null,
  attempts integer not null default 0,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- Become-an-agent requests
create table if not exists agency_requests (
  id uuid primary key default gen_random_uuid(),
  data jsonb not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- Contact form messages
create table if not exists contact_messages (
  id bigserial primary key,
  name text, email text, phone text, message text,
  created_at timestamptz not null default now()
);

-- Upgrades for databases created before a column existed
alter table clients add column if not exists sms_ok boolean not null default true;
alter table quotes add column if not exists market text; -- wholesaler/MGA the quote came through (internal only)
