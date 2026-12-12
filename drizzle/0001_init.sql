CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'member',
  country_code text NOT NULL DEFAULT 'NG',
  state text NOT NULL DEFAULT '',
  account_type text NOT NULL DEFAULT 'practitioner',
  practitioner_type text,
  reset_token text,
  reset_expires timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS state text NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN IF NOT EXISTS account_type text NOT NULL DEFAULT 'practitioner';
ALTER TABLE users ADD COLUMN IF NOT EXISTS practitioner_type text;
UPDATE users SET country_code = 'NG';
UPDATE users SET practitioner_type = 'Actor' WHERE account_type = 'practitioner' AND practitioner_type IS NULL;

CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS practitioners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  category text NOT NULL,
  location text NOT NULL DEFAULT '',
  country_code text NOT NULL DEFAULT 'NG',
  experience_years integer NOT NULL DEFAULT 0,
  availability text NOT NULL DEFAULT 'Available',
  rate_range text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  instagram text NOT NULL DEFAULT '',
  website text NOT NULL DEFAULT '',
  showreel_url text NOT NULL DEFAULT '',
  clip_url text NOT NULL DEFAULT '',
  profile_photo text NOT NULL DEFAULT '',
  notable_works jsonb NOT NULL DEFAULT '[]'::jsonb,
  secondary_roles jsonb NOT NULL DEFAULT '[]'::jsonb,
  featured boolean NOT NULL DEFAULT false,
  feature_requested boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS practitioners_category_idx ON practitioners (category);
CREATE INDEX IF NOT EXISTS practitioners_country_idx ON practitioners (country_code);
CREATE INDEX IF NOT EXISTS practitioners_featured_idx ON practitioners (featured);
UPDATE practitioners SET country_code = 'NG';
UPDATE users AS account
SET practitioner_type = practitioner.category
FROM practitioners AS practitioner
WHERE practitioner.user_id = account.id
  AND account.account_type = 'practitioner';

CREATE TABLE IF NOT EXISTS practitioner_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  practitioner_id uuid NOT NULL REFERENCES practitioners(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (practitioner_id, user_id)
);

CREATE TABLE IF NOT EXISTS ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  practitioner_id uuid NOT NULL REFERENCES practitioners(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  professionalism smallint NOT NULL,
  skill_level smallint NOT NULL,
  collaboration smallint NOT NULL,
  overall smallint NOT NULL,
  review text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (practitioner_id, user_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type text NOT NULL,
  target_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body text NOT NULL,
  constructive boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS comments_target_idx ON comments (target_type, target_id);

CREATE TABLE IF NOT EXISTS news_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Industry News',
  author_name text NOT NULL DEFAULT 'TheNollyWoodHub Editorial',
  cover_image text NOT NULL DEFAULT '',
  featured boolean NOT NULL DEFAULT false,
  country_code text NOT NULL DEFAULT 'NG',
  tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  views integer NOT NULL DEFAULT 0,
  published_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS movies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  synopsis text NOT NULL DEFAULT '',
  tagline text NOT NULL DEFAULT '',
  director text NOT NULL DEFAULT '',
  producer text NOT NULL DEFAULT '',
  genres jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'Coming Soon',
  rating real NOT NULL DEFAULT 0,
  poster_url text NOT NULL DEFAULT '',
  trailer_url text NOT NULL DEFAULT '',
  platforms jsonb NOT NULL DEFAULT '[]'::jsonb,
  release_date date,
  country_code text NOT NULL DEFAULT 'NG',
  featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS auditions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  production_title text NOT NULL DEFAULT '',
  production_type text NOT NULL DEFAULT 'Feature Film',
  status text NOT NULL DEFAULT 'Open',
  location text NOT NULL DEFAULT '',
  country_code text NOT NULL DEFAULT 'NG',
  is_online boolean NOT NULL DEFAULT false,
  audition_date date,
  deadline date,
  description text NOT NULL DEFAULT '',
  requirements text NOT NULL DEFAULT '',
  roles jsonb NOT NULL DEFAULT '[]'::jsonb,
  producer_name text NOT NULL DEFAULT '',
  contact_email text NOT NULL DEFAULT '',
  contact_phone text NOT NULL DEFAULT '',
  poster_url text NOT NULL DEFAULT '',
  clip_url text NOT NULL DEFAULT '',
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audition_id uuid NOT NULL REFERENCES auditions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  note text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'New',
  internal_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (audition_id, user_id)
);

ALTER TABLE applications ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'New';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS internal_note text NOT NULL DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE IF NOT EXISTS awards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year integer NOT NULL,
  category text NOT NULL,
  winner_name text NOT NULL,
  movie_title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  nominees jsonb NOT NULL DEFAULT '[]'::jsonb,
  country_code text NOT NULL DEFAULT 'NG',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS guilds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  abbreviation text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  founded_year integer,
  category text NOT NULL DEFAULT '',
  country_code text NOT NULL DEFAULT 'NG',
  website text NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS history_eras (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sort_order integer NOT NULL,
  era text NOT NULL,
  years text NOT NULL,
  description text NOT NULL DEFAULT '',
  tone text NOT NULL DEFAULT 'gold',
  pioneers jsonb NOT NULL DEFAULT '[]'::jsonb,
  events jsonb NOT NULL DEFAULT '[]'::jsonb,
  country_code text NOT NULL DEFAULT 'NG'
);

CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  type text NOT NULL,
  location text NOT NULL,
  description text NOT NULL DEFAULT '',
  country_code text NOT NULL DEFAULT 'NG'
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL DEFAULT '',
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  amount_minor integer NOT NULL,
  currency text NOT NULL,
  interval text NOT NULL DEFAULT 'month',
  country_code text,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  active boolean NOT NULL DEFAULT true,
  UNIQUE (code, currency)
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  plan_code text NOT NULL,
  currency text NOT NULL,
  country_code text NOT NULL,
  status text NOT NULL,
  current_period_end timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

UPDATE users
SET practitioner_type = 'Producer'
WHERE id IN (SELECT user_id FROM subscriptions WHERE plan_code = 'studio');

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_code text NOT NULL,
  amount_minor integer NOT NULL,
  currency text NOT NULL,
  country_code text NOT NULL,
  provider text NOT NULL,
  provider_ref text NOT NULL DEFAULT '',
  status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  channel text NOT NULL,
  recipient text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'logged',
  created_at timestamptz NOT NULL DEFAULT now()
);
