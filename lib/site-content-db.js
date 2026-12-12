import { randomUUID } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { DEFAULT_WHY_CHOOSE_FEATURES, DEFAULT_DETAILED_SERVICES } from "./site-content-detail-defaults";
import {
  healthPackages, services, healthTests, healthServiceCatalog, packageTests, serviceTests,
  packageServiceItems, reviews, trustStats, aboutGallery, slideshowImages, whyChooseFeatures,
  siteContact, openingHours, packageTableSettings, packageTableRows, packageTableValues, siteContent,
} from "../db/schema";

const list = (value) => Array.isArray(value) ? value : [];
const asText = (value) => value == null ? "" : String(value);
const orderBy = (field) => asc(field);

export async function readStructuredSiteContent(db, importLegacy = false) {
  if (importLegacy) {
    const [existingPackage] = await db.select({ id: healthPackages.id }).from(healthPackages).limit(1);
    const [existingService] = await db.select({ id: services.id }).from(services).limit(1);
    const [existingContact] = await db.select({ id: siteContact.id }).from(siteContact).limit(1);
    if (!existingPackage && !existingService && !existingContact) {
      const [legacy] = await db.select().from(siteContent).where(eq(siteContent.key, "global")).limit(1);
      if (legacy?.content && Object.keys(legacy.content).length) {
        const old = legacy.content;
        const openingHoursLegacy = list(old.contact?.openingHours);
        const weekdays = openingHoursLegacy.find((item) => item.day === "Monday") || {};
        const sunday = openingHoursLegacy.find((item) => item.day === "Sunday") || {};
        const normalized = {
          ...old,
          contact: {
            ...(old.contact || {}),
            weeklyHours: old.contact?.weeklyHours || { open: weekdays.open || "", close: weekdays.close || "", closed: Boolean(weekdays.closed) },
            sundayHours: old.contact?.sundayHours || { open: sunday.open || "", close: sunday.close || "", closed: Boolean(sunday.closed) },
          },
        };
        await saveStructuredSiteContent(db, normalized);
      }
    }
  }
  const [
    packages, serviceRows, tests, serviceCatalog, reviewRows, stats, gallery, slides, features,
    [contact], hours, [tableSettings], customRows, customValues,
  ] = await Promise.all([
    db.select().from(healthPackages).orderBy(orderBy(healthPackages.displayOrder)),
    db.select().from(services).orderBy(orderBy(services.displayOrder)),
    db.select().from(healthTests).orderBy(orderBy(healthTests.name)),
    db.select().from(healthServiceCatalog).orderBy(orderBy(healthServiceCatalog.name)),
    db.select().from(reviews).orderBy(orderBy(reviews.displayOrder)),
    db.select().from(trustStats).orderBy(orderBy(trustStats.displayOrder)),
    db.select().from(aboutGallery).orderBy(orderBy(aboutGallery.displayOrder)),
    db.select().from(slideshowImages).orderBy(orderBy(slideshowImages.displayOrder)),
    db.select().from(whyChooseFeatures).orderBy(orderBy(whyChooseFeatures.displayOrder)),
    db.select().from(siteContact).where(eq(siteContact.id, 1)).limit(1),
    db.select().from(openingHours),
    db.select().from(packageTableSettings).where(eq(packageTableSettings.id, 1)).limit(1),
    db.select().from(packageTableRows).orderBy(orderBy(packageTableRows.displayOrder)),
    db.select().from(packageTableValues),
  ]);
  const packageLinks = packages.length ? await db.select({ packageId: packageTests.packageId, name: healthTests.name })
    .from(packageTests).innerJoin(healthTests, eq(packageTests.testId, healthTests.id)).orderBy(orderBy(packageTests.displayOrder)) : [];
  const serviceLinks = serviceRows.length ? await db.select({ serviceId: serviceTests.serviceId, name: healthTests.name })
    .from(serviceTests).innerJoin(healthTests, eq(serviceTests.testId, healthTests.id)).orderBy(orderBy(serviceTests.displayOrder)) : [];
  const packageServiceLinks = packages.length ? await db.select({ packageId: packageServiceItems.packageId, name: healthServiceCatalog.name }).from(packageServiceItems).innerJoin(healthServiceCatalog, eq(packageServiceItems.serviceId, healthServiceCatalog.id)).orderBy(orderBy(packageServiceItems.displayOrder)) : [];
  const valueByRow = new Map();
  for (const entry of customValues) {
    const pkg = packages.find((item) => item.id === entry.packageId);
    if (!pkg) continue;
    if (!valueByRow.has(entry.rowId)) valueByRow.set(entry.rowId, {});
    valueByRow.get(entry.rowId)[pkg.name] = entry.value;
  }
  const testsByPackage = new Map(), testsByService = new Map(), servicesByPackage = new Map();
  for (const link of packageLinks) testsByPackage.set(link.packageId, [...(testsByPackage.get(link.packageId) || []), link.name]);
  for (const link of serviceLinks) testsByService.set(link.serviceId, [...(testsByService.get(link.serviceId) || []), link.name]);
  for (const link of packageServiceLinks) servicesByPackage.set(link.packageId, [...(servicesByPackage.get(link.packageId) || []), link.name]);
  const formattedServices = serviceRows.map((item) => ({
    ...item, order: item.displayOrder, shortDescription: item.description, areas: list(item.areas), tests: testsByService.get(item.id) || [],
    benefits: list(item.benefits), features: list(item.features),
  }));
  const contactData = contact ? {
    phone: contact.phone, whatsapp: contact.whatsapp, email: contact.email, address: contact.address,
    mapUrl: contact.mapUrl, hoursNote: contact.hoursNote,
    weeklyHours: (() => { const h = hours.find((x) => x.groupKey === "weekly") || {}; return { open: h.openTime ? String(h.openTime).slice(0, 5) : "", close: h.closeTime ? String(h.closeTime).slice(0, 5) : "", closed: Boolean(h.isClosed) }; })(),
    sundayHours: (() => { const h = hours.find((x) => x.groupKey === "sunday") || {}; return { open: h.openTime ? String(h.openTime).slice(0, 5) : "", close: h.closeTime ? String(h.closeTime).slice(0, 5) : "", closed: Boolean(h.isClosed) }; })(),
  } : {};
  return {
    healthPackages: packages.map((item) => ({
      ...item, order: item.displayOrder, price: item.price == null ? "" : Number(item.price), tests: testsByPackage.get(item.id) || [],
      includedServices: servicesByPackage.get(item.id) || [],
    })),
    healthTestCatalog: tests.map((item) => item.name),
    healthServiceCatalog: serviceCatalog.map((item) => item.name),
    services: formattedServices, detailedServices: formattedServices.length ? formattedServices : DEFAULT_DETAILED_SERVICES,
    reviews: reviewRows.map((item) => ({ ...item, date: item.reviewDate || "", text: item.reviewText })),
    contact: contactData,
    trustStats: stats.map((item) => ({ ...item, order: item.displayOrder, value: Number(item.value) })),
    aboutGallery: gallery.map((item) => ({ ...item, order: item.displayOrder })),
    slideshowImages: slides.map((item) => ({ ...item, order: item.displayOrder })),
    whyChooseFeatures: features.length ? features : DEFAULT_WHY_CHOOSE_FEATURES,
    healthPackageTable: {
      ...(tableSettings || { title: "Compare Our Health Packages", description: "", note: "" }),
      rows: customRows.map((row) => ({ id: row.id, label: row.label, values: valueByRow.get(row.id) || {} })),
    },
  };
}

async function replaceRows(db, table, rows) {
  await db.delete(table);
  if (rows.length) await db.insert(table).values(rows);
}

export async function saveStructuredSiteContent(db, input) {
  const packages = list(input.healthPackages);
  const serviceRows = list(input.services).length ? list(input.services) : list(input.detailedServices);
  const testNames = [...new Set([
    ...list(input.healthTestCatalog),
    ...packages.flatMap((item) => list(item.tests)),
    ...serviceRows.flatMap((item) => list(item.tests)),
  ].map((name) => asText(name).trim()).filter(Boolean))];
  const serviceNames = [...new Set(list(input.healthServiceCatalog).map((name) => asText(name).trim()).filter(Boolean))];

  await db.transaction(async (tx) => {
    await tx.delete(packageTests);
    await tx.delete(serviceTests);
    await tx.delete(packageServiceItems);
    await tx.delete(packageTableValues);
    await tx.delete(packageTableRows);
    await tx.delete(healthPackages);
    await tx.delete(services);
    await tx.delete(healthTests);
    await tx.delete(healthServiceCatalog);
    await tx.delete(reviews);
    await tx.delete(trustStats);
    await tx.delete(aboutGallery);
    await tx.delete(slideshowImages);
    await tx.delete(whyChooseFeatures);

    const testIds = new Map();
    if (testNames.length) {
      const inserted = await tx.insert(healthTests).values(testNames.map((name) => ({ name }))).returning();
      inserted.forEach((item) => testIds.set(item.name, item.id));
    }
    const serviceIds = new Map();
    if (serviceNames.length) {
      const inserted = await tx.insert(healthServiceCatalog).values(serviceNames.map((name) => ({ name }))).returning();
      inserted.forEach((item) => serviceIds.set(item.name, item.id));
    }

    const packageIds = new Map();
    const packageRecords = packages.map((item, index) => {
      const id = item.id || randomUUID();
      packageIds.set(item.name, id);
      const numericPrice = item.price === "" || item.price == null ? null : Number(item.price);
      if (numericPrice != null && (!Number.isFinite(numericPrice) || numericPrice < 0)) throw new Error("Package prices must be valid non-negative numbers.");
      return {
        id, name: asText(item.name), price: numericPrice == null ? null : String(numericPrice),
        description: asText(item.description), shortDescription: asText(item.shortDescription),
        category: asText(item.category), benefits: asText(item.benefits), suitable: asText(item.suitable),
        preparation: asText(item.preparation), fasting: asText(item.fasting), reportTime: asText(item.reportTime),
        terms: asText(item.terms), duration: asText(item.duration), image: asText(item.image), originalImage: item.originalImage || null,
        storageKey: item.storageKey || null, imageAlt: asText(item.imageAlt), featured: Boolean(item.featured),
        visible: item.visible !== false, displayOrder: Number(item.order) || index + 1,
      };
    });
    if (packageRecords.length) await tx.insert(healthPackages).values(packageRecords);

    const normalizedServices = serviceRows.map((item, index) => ({
      id: asText(item.id || `service-${index + 1}`), name: asText(item.name), category: asText(item.category || "Diagnostics"),
      headline: asText(item.headline), description: asText(item.description || item.intro), intro: asText(item.intro),
      detail: asText(item.detail), areas: list(item.areas), benefits: list(item.benefits), features: list(item.features),
      alt: asText(item.alt), image: asText(item.image), originalImage: item.originalImage || null,
      storageKey: item.storageKey || null, visible: item.visible !== false, displayOrder: Number(item.order) || index + 1,
    }));
    if (normalizedServices.length) await tx.insert(services).values(normalizedServices);

    const packageTestRows = [], serviceTestRows = [], packageServiceRows = [];
    for (const item of packages) {
      const packageId = packageIds.get(item.name);
      list(item.tests).forEach((name, index) => { if (testIds.has(name)) packageTestRows.push({ packageId, testId: testIds.get(name), displayOrder: index + 1 }); });
      list(item.includedServices).forEach((name, index) => { if (serviceIds.has(name)) packageServiceRows.push({ packageId, serviceId: serviceIds.get(name), displayOrder: index + 1 }); });
    }
    for (const item of normalizedServices) list(serviceRows.find((row) => row.id === item.id)?.tests).forEach((name, index) => {
      if (testIds.has(name)) serviceTestRows.push({ serviceId: item.id, testId: testIds.get(name), displayOrder: index + 1 });
    });
    if (packageTestRows.length) await tx.insert(packageTests).values(packageTestRows);
    if (serviceTestRows.length) await tx.insert(serviceTests).values(serviceTestRows);
    if (packageServiceRows.length) await tx.insert(packageServiceItems).values(packageServiceRows);

    const reviewRecords = list(input.reviews).map((item, index) => ({
      id: item.id || randomUUID(), name: asText(item.name), rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
      reviewDate: item.date || null, reviewText: asText(item.text), approved: Boolean(item.approved), displayOrder: index + 1,
    }));
    if (reviewRecords.length) await tx.insert(reviews).values(reviewRecords);
    const stats = list(input.trustStats).map((item, index) => ({
      id: item.id || randomUUID(), value: String(Number(item.value) || 0), suffix: asText(item.suffix),
      label: asText(item.label), description: asText(item.description), visible: item.visible !== false, displayOrder: Number(item.order) || index + 1,
    }));
    if (stats.length) await tx.insert(trustStats).values(stats);
    const gallery = list(input.aboutGallery).map((item, index) => ({
      id: item.id || randomUUID(), title: asText(item.title), image: asText(item.image),
      originalImage: item.originalImage || null, storageKey: item.storageKey || item.publicId || null,
      alt: asText(item.alt), displayOrder: index + 1,
    }));
    if (gallery.length) await tx.insert(aboutGallery).values(gallery);
    const slides = list(input.slideshowImages).map((item, index) => ({
      id: item.id || randomUUID(), title: asText(item.title), alt: asText(item.alt), image: asText(item.image),
      originalImage: item.originalImage || null, storageKey: item.storageKey || item.publicId || null,
      visible: item.visible !== false, displayOrder: Number(item.order) || index + 1,
    }));
    if (slides.length) await tx.insert(slideshowImages).values(slides);
    const featureRows = list(input.whyChooseFeatures).map((item, index) => ({
      id: item.id || randomUUID(), icon: asText(item.icon || "flask"), title: asText(item.title),
      description: asText(item.description), displayOrder: index + 1,
    }));
    if (featureRows.length) await tx.insert(whyChooseFeatures).values(featureRows);

    const c = input.contact || {};
    await tx.insert(siteContact).values({
      id: 1, phone: asText(c.phone), whatsapp: asText(c.whatsapp), email: asText(c.email),
      address: asText(c.address), mapUrl: asText(c.mapUrl), hoursNote: asText(c.hoursNote),
    }).onConflictDoUpdate({ target: siteContact.id, set: {
      phone: asText(c.phone), whatsapp: asText(c.whatsapp), email: asText(c.email),
      address: asText(c.address), mapUrl: asText(c.mapUrl), hoursNote: asText(c.hoursNote),
    } });
    const hours = [
      { groupKey: "weekly", openTime: c.weeklyHours?.open || null, closeTime: c.weeklyHours?.close || null, isClosed: Boolean(c.weeklyHours?.closed) },
      { groupKey: "sunday", openTime: c.sundayHours?.open || null, closeTime: c.sundayHours?.close || null, isClosed: Boolean(c.sundayHours?.closed) },
    ];
    for (const item of hours) await tx.insert(openingHours).values(item)
      .onConflictDoUpdate({ target: openingHours.groupKey, set: { openTime: item.openTime, closeTime: item.closeTime, isClosed: item.isClosed } });

    const table = input.healthPackageTable || {};
    await tx.insert(packageTableSettings).values({
      id: 1, title: asText(table.title || "Compare Our Health Packages"), description: asText(table.description),
      note: asText(table.note), showIncludedTests: table.showIncludedTests !== false,
      showPackageServices: table.showPackageServices !== false, serviceLabel: asText(table.serviceLabel || "Package services"),
      showPackagePrice: table.showPackagePrice !== false, showNextStep: table.showNextStep !== false,
      nextStepLabel: asText(table.nextStepLabel || "Next step"), bookButtonText: asText(table.bookButtonText || "Book"),
    }).onConflictDoUpdate({ target: packageTableSettings.id, set: {
      title: asText(table.title || "Compare Our Health Packages"), description: asText(table.description), note: asText(table.note),
      showIncludedTests: table.showIncludedTests !== false, showPackageServices: table.showPackageServices !== false,
      serviceLabel: asText(table.serviceLabel || "Package services"), showPackagePrice: table.showPackagePrice !== false,
      showNextStep: table.showNextStep !== false, nextStepLabel: asText(table.nextStepLabel || "Next step"),
      bookButtonText: asText(table.bookButtonText || "Book"),
    } });
    const customRows = list(table.rows).map((row, index) => ({ id: row.id || randomUUID(), label: asText(row.label), displayOrder: index + 1 }));
    if (customRows.length) await tx.insert(packageTableRows).values(customRows);
    const values = [];
    list(table.rows).forEach((row, index) => {
      const rowId = customRows[index].id;
      for (const [packageName, value] of Object.entries(row.values || {})) {
        const packageId = packageIds.get(packageName);
        if (packageId) values.push({ rowId, packageId, value: asText(value) });
      }
    });
    if (values.length) await tx.insert(packageTableValues).values(values);
  });
  return readStructuredSiteContent(db, false);
}

export async function updateStructuredImage(db, collection, index, itemId, imageFields) {
  const order = Math.max(0, Number(index) || 0) + 1;
  if (collection === "services" || collection === "detailedServices") {
    if (!itemId) throw new Error("A service ID is required to update its image.");
    const [updated] = await db.update(services).set({
      image: imageFields.image, originalImage: imageFields.originalImage, storageKey: imageFields.storageKey,
    }).where(eq(services.id, itemId)).returning({ id: services.id });
    if (!updated) throw new Error("The selected service no longer exists. Refresh the admin editor and try again.");
    return;
  }
  const targets = {
    healthPackages: healthPackages,
    slideshowImages: slideshowImages,
    aboutGallery: aboutGallery,
  };
  const table = targets[collection];
  if (!table) throw new Error("Unsupported image collection.");
  const [target] = await db.select({ id: table.id }).from(table).where(itemId ? eq(table.id, itemId) : eq(table.displayOrder, order)).limit(1);
  if (!target) throw new Error("The selected item no longer exists. Refresh the admin editor and try again.");
  await db.update(table).set({
    image: imageFields.image, originalImage: imageFields.originalImage, storageKey: imageFields.storageKey,
  }).where(eq(table.id, target.id));
}
