import {
  pgTable, text, boolean, timestamp, index, uniqueIndex, uuid, integer,
  numeric, date, time, primaryKey, jsonb,
} from "drizzle-orm/pg-core";

// Better Auth
export const user = pgTable("user", {
  id: text("id").primaryKey(), name: text("name").notNull(), email: text("email").notNull(),
  emailVerified: boolean("email_verified").notNull().default(false), image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("user_email_unique").on(t.email)]);
export const session = pgTable("session", {
  id: text("id").primaryKey(), expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull(), createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text("ip_address"), userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
}, (t) => [uniqueIndex("session_token_unique").on(t.token), index("session_user_id_idx").on(t.userId)]);
export const account = pgTable("account", {
  id: text("id").primaryKey(), accountId: text("account_id").notNull(), providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"), refreshToken: text("refresh_token"), idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"), password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("account_user_id_idx").on(t.userId)]);
export const verification = pgTable("verification", {
  id: text("id").primaryKey(), identifier: text("identifier").notNull(), value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("verification_identifier_idx").on(t.identifier)]);

// CRM
export const crmCustomers = pgTable("crm_customers", {
  id: uuid("id").primaryKey().defaultRandom(), name: text("name").notNull(), phone: text("phone").notNull(),
  email: text("email").notNull().default(""), source: text("source").notNull().default("Website"),
  lastContactAt: timestamp("last_contact_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("crm_customers_phone_unique").on(t.phone), index("crm_customers_updated_at_idx").on(t.updatedAt)]);
export const crmEnquiries = pgTable("crm_enquiries", {
  id: uuid("id").primaryKey().defaultRandom(), customerId: uuid("customer_id").notNull().references(() => crmCustomers.id, { onDelete: "cascade" }),
  subject: text("subject").notNull().default("General enquiry"), message: text("message").notNull().default(""),
  source: text("source").notNull().default("Website"), status: text("status").notNull().default("new"),
  priority: text("priority").notNull().default("normal"), assignedTo: text("assigned_to").notNull().default(""),
  notes: jsonb("notes").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("crm_enquiries_status_created_idx").on(t.status, t.createdAt), index("crm_enquiries_customer_idx").on(t.customerId)]);
export const crmBookings = pgTable("crm_bookings", {
  id: uuid("id").primaryKey().defaultRandom(), customerId: uuid("customer_id").notNull().references(() => crmCustomers.id, { onDelete: "cascade" }),
  service: text("service").notNull(), appointmentAt: timestamp("appointment_at", { withTimezone: true }).notNull(),
  status: text("status").notNull().default("requested"), source: text("source").notNull().default("Admin"),
  instructions: text("instructions").notNull().default(""), notes: text("notes").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("crm_bookings_appointment_status_idx").on(t.appointmentAt, t.status), index("crm_bookings_customer_idx").on(t.customerId)]);
export const crmActivities = pgTable("crm_activities", {
  id: uuid("id").primaryKey().defaultRandom(), entityType: text("entity_type").notNull(), entityId: uuid("entity_id").notNull(),
  action: text("action").notNull(), description: text("description").notNull(), performedBy: text("performed_by").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("crm_activities_created_at_idx").on(t.createdAt), index("crm_activities_entity_idx").on(t.entityType, t.entityId)]);

// Structured CMS
export const healthPackages = pgTable("health_packages", {
  id: uuid("id").primaryKey().defaultRandom(), name: text("name").notNull(), price: numeric("price", { precision: 10, scale: 2 }),
  description: text("description").notNull().default(""), shortDescription: text("short_description").notNull().default(""),
  category: text("category").notNull().default(""), benefits: text("benefits").notNull().default(""),
  suitable: text("suitable").notNull().default(""), preparation: text("preparation").notNull().default(""),
  fasting: text("fasting").notNull().default(""), reportTime: text("report_time").notNull().default(""),
  terms: text("terms").notNull().default(""), duration: text("duration").notNull().default(""),
  image: text("image").notNull().default(""), originalImage: text("original_image"), storageKey: text("storage_key"),
  imageAlt: text("image_alt").notNull().default(""), featured: boolean("featured").notNull().default(false),
  visible: boolean("visible").notNull().default(true), displayOrder: integer("display_order").notNull().default(0),
}, (t) => [uniqueIndex("health_packages_name_unique").on(t.name), index("health_packages_visible_order_idx").on(t.visible, t.displayOrder)]);
export const services = pgTable("services", {
  id: text("id").primaryKey(), name: text("name").notNull(), category: text("category").notNull().default("Diagnostics"),
  headline: text("headline").notNull().default(""), description: text("description").notNull().default(""),
  intro: text("intro").notNull().default(""), detail: text("detail").notNull().default(""),
  areas: text("areas").array().notNull().default([]), benefits: text("benefits").array().notNull().default([]),
  features: text("features").array().notNull().default([]), alt: text("alt").notNull().default(""),
  image: text("image").notNull().default(""), originalImage: text("original_image"), storageKey: text("storage_key"),
  visible: boolean("visible").notNull().default(true), displayOrder: integer("display_order").notNull().default(0),
}, (t) => [index("services_visible_order_idx").on(t.visible, t.displayOrder)]);
export const healthServiceCatalog = pgTable("health_service_catalog", {
  id: uuid("id").primaryKey().defaultRandom(), name: text("name").notNull(),
}, (t) => [uniqueIndex("health_service_catalog_name_unique").on(t.name)]);
export const healthTests = pgTable("health_tests", {
  id: uuid("id").primaryKey().defaultRandom(), name: text("name").notNull(), category: text("category").notNull().default(""),
  description: text("description").notNull().default(""), visible: boolean("visible").notNull().default(true),
}, (t) => [uniqueIndex("health_tests_name_unique").on(t.name)]);
export const packageTests = pgTable("package_tests", {
  packageId: uuid("package_id").notNull().references(() => healthPackages.id, { onDelete: "cascade" }),
  testId: uuid("test_id").notNull().references(() => healthTests.id, { onDelete: "cascade" }),
  displayOrder: integer("display_order").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.packageId, t.testId] })]);
export const serviceTests = pgTable("service_tests", {
  serviceId: text("service_id").notNull().references(() => services.id, { onDelete: "cascade" }),
  testId: uuid("test_id").notNull().references(() => healthTests.id, { onDelete: "cascade" }),
  displayOrder: integer("display_order").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.serviceId, t.testId] })]);
export const packageServiceItems = pgTable("package_service_items", {
  id: uuid("id").primaryKey().defaultRandom(), packageId: uuid("package_id").notNull().references(() => healthPackages.id, { onDelete: "cascade" }),
  serviceId: uuid("service_id").notNull().references(() => healthServiceCatalog.id, { onDelete: "cascade" }),
  displayOrder: integer("display_order").notNull().default(0),
});
export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(), name: text("name").notNull(), rating: integer("rating").notNull().default(5),
  reviewDate: date("review_date"), reviewText: text("review_text").notNull(), approved: boolean("approved").notNull().default(false),
  displayOrder: integer("display_order").notNull().default(0),
});
export const trustStats = pgTable("trust_stats", {
  id: uuid("id").primaryKey().defaultRandom(), value: numeric("value", { precision: 12, scale: 2 }).notNull(),
  suffix: text("suffix").notNull().default(""), label: text("label").notNull(), description: text("description").notNull().default(""),
  visible: boolean("visible").notNull().default(true), displayOrder: integer("display_order").notNull().default(0),
});
export const aboutGallery = pgTable("about_gallery", {
  id: uuid("id").primaryKey().defaultRandom(), title: text("title").notNull().default(""),
  image: text("image").notNull().default(""), originalImage: text("original_image"), storageKey: text("storage_key"),
  alt: text("alt").notNull().default(""), displayOrder: integer("display_order").notNull().default(0),
});
export const slideshowImages = pgTable("slideshow_images", {
  id: uuid("id").primaryKey().defaultRandom(), title: text("title").notNull().default(""),
  alt: text("alt").notNull().default(""), image: text("image").notNull().default(""),
  originalImage: text("original_image"), storageKey: text("storage_key"),
  visible: boolean("visible").notNull().default(true), displayOrder: integer("display_order").notNull().default(0),
});
export const whyChooseFeatures = pgTable("why_choose_features", {
  id: uuid("id").primaryKey().defaultRandom(), icon: text("icon").notNull().default("flask"),
  title: text("title").notNull(), description: text("description").notNull().default(""), displayOrder: integer("display_order").notNull().default(0),
});
export const siteContact = pgTable("site_contact", {
  id: integer("id").primaryKey().default(1), phone: text("phone").notNull().default(""),
  whatsapp: text("whatsapp").notNull().default(""), email: text("email").notNull().default(""),
  address: text("address").notNull().default(""), mapUrl: text("map_url").notNull().default(""),
  hoursNote: text("hours_note").notNull().default(""),
});
export const openingHours = pgTable("opening_hours", {
  groupKey: text("group_key").primaryKey(), openTime: time("open_time"), closeTime: time("close_time"),
  isClosed: boolean("is_closed").notNull().default(false),
});
export const packageTableSettings = pgTable("package_table_settings", {
  id: integer("id").primaryKey().default(1), title: text("title").notNull().default("Compare Our Health Packages"),
  description: text("description").notNull().default(""), note: text("note").notNull().default(""),
  showIncludedTests: boolean("show_included_tests").notNull().default(true), showPackageServices: boolean("show_package_services").notNull().default(true),
  serviceLabel: text("service_label").notNull().default("Package services"), showPackagePrice: boolean("show_package_price").notNull().default(true),
  showNextStep: boolean("show_next_step").notNull().default(true), nextStepLabel: text("next_step_label").notNull().default("Next step"),
  bookButtonText: text("book_button_text").notNull().default("Book"),
});
export const packageTableRows = pgTable("package_table_rows", {
  id: uuid("id").primaryKey().defaultRandom(), label: text("label").notNull(), displayOrder: integer("display_order").notNull().default(0),
});
export const packageTableValues = pgTable("package_table_values", {
  rowId: uuid("row_id").notNull().references(() => packageTableRows.id, { onDelete: "cascade" }),
  packageId: uuid("package_id").notNull().references(() => healthPackages.id, { onDelete: "cascade" }),
  value: text("value").notNull().default(""),
}, (t) => [primaryKey({ columns: [t.rowId, t.packageId] })]);

 // Legacy JSONB row retained only for one-time import into the relational CMS.
export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey().default("global"),
  content: jsonb("content").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
