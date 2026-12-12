import mongoose from "mongoose";

const SiteContentSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: "global", index: true },
  healthPackages: { type: mongoose.Schema.Types.Mixed, default: [] },
  healthTestCatalog: { type: mongoose.Schema.Types.Mixed, default: [] },
  healthServiceCatalog: { type: mongoose.Schema.Types.Mixed, default: [] },
  healthPackageTable: { type: mongoose.Schema.Types.Mixed, default: { title: "Compare Our Health Packages", description: "Compare the included screening tests before choosing a package.", note: "Package contents, current pricing and service arrangements should be reconfirmed with BioQuest before your visit.", rows: [] } },
  services: { type: mongoose.Schema.Types.Mixed, default: [] },
  reviews: { type: mongoose.Schema.Types.Mixed, default: [] },
  contact: { type: mongoose.Schema.Types.Mixed, default: {} },
  trustStats: { type: mongoose.Schema.Types.Mixed, default: [] },
  aboutGallery: { type: mongoose.Schema.Types.Mixed, default: [] },
  slideshowImages: { type: mongoose.Schema.Types.Mixed, default: [] },
  whyChooseFeatures: { type: mongoose.Schema.Types.Mixed, default: [] },
  detailedServices: { type: mongoose.Schema.Types.Mixed, default: [] },
}, { timestamps: true, minimize: false });

export default mongoose.models.SiteContent || mongoose.model("SiteContent", SiteContentSchema);
