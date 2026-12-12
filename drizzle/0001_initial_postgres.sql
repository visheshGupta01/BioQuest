CREATE TABLE IF NOT EXISTS "user" (
  id text PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE,
  email_verified boolean NOT NULL DEFAULT false, image text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS "session" (
  id text PRIMARY KEY, expires_at timestamptz NOT NULL, token text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  ip_address text, user_agent text, user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS session_user_id_idx ON "session"(user_id);
CREATE TABLE IF NOT EXISTS "account" (
  id text PRIMARY KEY, account_id text NOT NULL, provider_id text NOT NULL,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  access_token text, refresh_token text, id_token text, access_token_expires_at timestamptz,
  refresh_token_expires_at timestamptz, scope text, password text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS account_user_id_idx ON "account"(user_id);
CREATE TABLE IF NOT EXISTS "verification" (
  id text PRIMARY KEY, identifier text NOT NULL, value text NOT NULL, expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS verification_identifier_idx ON "verification"(identifier);

CREATE TABLE IF NOT EXISTS crm_customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, phone text NOT NULL UNIQUE,
  email text NOT NULL DEFAULT '', source text NOT NULL DEFAULT 'Website',
  last_contact_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS crm_customers_updated_at_idx ON crm_customers(updated_at DESC);

CREATE TABLE IF NOT EXISTS crm_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), customer_id uuid NOT NULL REFERENCES crm_customers(id) ON DELETE CASCADE,
  subject text NOT NULL DEFAULT 'General enquiry', message text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'Website', status text NOT NULL DEFAULT 'new',
  priority text NOT NULL DEFAULT 'normal', assigned_to text NOT NULL DEFAULT '',
  notes jsonb NOT NULL DEFAULT '[]'::jsonb, created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS crm_enquiries_status_created_idx ON crm_enquiries(status, created_at DESC);
CREATE INDEX IF NOT EXISTS crm_enquiries_customer_idx ON crm_enquiries(customer_id);

CREATE TABLE IF NOT EXISTS crm_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), customer_id uuid NOT NULL REFERENCES crm_customers(id) ON DELETE CASCADE,
  service text NOT NULL, appointment_at timestamptz NOT NULL, status text NOT NULL DEFAULT 'requested',
  source text NOT NULL DEFAULT 'Admin', instructions text NOT NULL DEFAULT '',
  notes jsonb NOT NULL DEFAULT '[]'::jsonb, created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS crm_bookings_appointment_status_idx ON crm_bookings(appointment_at, status);
CREATE INDEX IF NOT EXISTS crm_bookings_customer_idx ON crm_bookings(customer_id);

CREATE TABLE IF NOT EXISTS crm_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), entity_type text NOT NULL, entity_id uuid NOT NULL,
  action text NOT NULL, description text NOT NULL, performed_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS crm_activities_created_at_idx ON crm_activities(created_at DESC);
CREATE INDEX IF NOT EXISTS crm_activities_entity_idx ON crm_activities(entity_type, entity_id);

CREATE TABLE IF NOT EXISTS site_content (
  key text PRIMARY KEY DEFAULT 'global', content jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
