-- BioQuest structured CMS schema. Safe to apply after 0001_initial_postgres.sql.
CREATE TABLE IF NOT EXISTS health_packages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL UNIQUE, price numeric(10,2), description text NOT NULL DEFAULT '',
 benefits text NOT NULL DEFAULT '', suitable text NOT NULL DEFAULT '', duration text NOT NULL DEFAULT '',
 image text NOT NULL DEFAULT '', original_image text, storage_key text, image_alt text NOT NULL DEFAULT '',
 featured boolean NOT NULL DEFAULT false, visible boolean NOT NULL DEFAULT true, display_order integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS health_packages_visible_order_idx ON health_packages(visible, display_order);
-- Additional package fields required by the current CMS editor.
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS short_description text NOT NULL DEFAULT '';
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT '';
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS preparation text NOT NULL DEFAULT '';
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS fasting text NOT NULL DEFAULT '';
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS report_time text NOT NULL DEFAULT '';
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS terms text NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS services (
 id text PRIMARY KEY, name text NOT NULL, category text NOT NULL DEFAULT 'Diagnostics', headline text NOT NULL DEFAULT '',
 description text NOT NULL DEFAULT '', intro text NOT NULL DEFAULT '', detail text NOT NULL DEFAULT '',
 areas text[] NOT NULL DEFAULT '{}', benefits text[] NOT NULL DEFAULT '{}', features text[] NOT NULL DEFAULT '{}',
 alt text NOT NULL DEFAULT '', image text NOT NULL DEFAULT '', original_image text, storage_key text,
 visible boolean NOT NULL DEFAULT true, display_order integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS services_visible_order_idx ON services(visible, display_order);
CREATE TABLE IF NOT EXISTS health_tests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL UNIQUE, category text NOT NULL DEFAULT '',
 description text NOT NULL DEFAULT '', visible boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS package_tests (
 package_id uuid NOT NULL REFERENCES health_packages(id) ON DELETE CASCADE,
 test_id uuid NOT NULL REFERENCES health_tests(id) ON DELETE CASCADE, display_order integer NOT NULL DEFAULT 0,
 PRIMARY KEY(package_id,test_id)
);
CREATE TABLE IF NOT EXISTS service_tests (
 service_id text NOT NULL REFERENCES services(id) ON DELETE CASCADE,
 test_id uuid NOT NULL REFERENCES health_tests(id) ON DELETE CASCADE, display_order integer NOT NULL DEFAULT 0,
 PRIMARY KEY(service_id,test_id)
);
CREATE TABLE IF NOT EXISTS health_service_catalog (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS package_service_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), package_id uuid NOT NULL REFERENCES health_packages(id) ON DELETE CASCADE,
 service_id uuid NOT NULL REFERENCES health_service_catalog(id) ON DELETE CASCADE, display_order integer NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reviews (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, rating integer NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
 review_date date, review_text text NOT NULL, approved boolean NOT NULL DEFAULT false, display_order integer NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS trust_stats (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), value numeric(12,2) NOT NULL, suffix text NOT NULL DEFAULT '',
 label text NOT NULL, description text NOT NULL DEFAULT '', visible boolean NOT NULL DEFAULT true, display_order integer NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS about_gallery (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL DEFAULT '', image text NOT NULL DEFAULT '',
 original_image text, storage_key text, alt text NOT NULL DEFAULT '', display_order integer NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS slideshow_images (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL DEFAULT '', alt text NOT NULL DEFAULT '',
 image text NOT NULL DEFAULT '', original_image text, storage_key text, visible boolean NOT NULL DEFAULT true, display_order integer NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS why_choose_features (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), icon text NOT NULL DEFAULT 'flask', title text NOT NULL,
 description text NOT NULL DEFAULT '', display_order integer NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS site_contact (
 id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1), phone text NOT NULL DEFAULT '', whatsapp text NOT NULL DEFAULT '',
 email text NOT NULL DEFAULT '', address text NOT NULL DEFAULT '', map_url text NOT NULL DEFAULT '', hours_note text NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS opening_hours (
 group_key text PRIMARY KEY CHECK (group_key IN ('weekly','sunday')), open_time time, close_time time, is_closed boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS package_table_settings (
 id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1), title text NOT NULL DEFAULT 'Compare Our Health Packages',
 description text NOT NULL DEFAULT '', note text NOT NULL DEFAULT '', show_included_tests boolean NOT NULL DEFAULT true,
 show_package_services boolean NOT NULL DEFAULT true, service_label text NOT NULL DEFAULT 'Package services',
 show_package_price boolean NOT NULL DEFAULT true, show_next_step boolean NOT NULL DEFAULT true,
 next_step_label text NOT NULL DEFAULT 'Next step', book_button_text text NOT NULL DEFAULT 'Book'
);
CREATE TABLE IF NOT EXISTS package_table_rows (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), label text NOT NULL, display_order integer NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS package_table_values (
 row_id uuid NOT NULL REFERENCES package_table_rows(id) ON DELETE CASCADE,
 package_id uuid NOT NULL REFERENCES health_packages(id) ON DELETE CASCADE, value text NOT NULL DEFAULT '',
 PRIMARY KEY(row_id,package_id)
);
-- The old JSONB record is intentionally retained temporarily for rollback and inspection.

