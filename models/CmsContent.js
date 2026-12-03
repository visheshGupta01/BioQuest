import mongoose from "mongoose";

const CmsContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    // Keep the legacy fields during migration so existing documents remain readable.
    sections: { type: mongoose.Schema.Types.Mixed, default: undefined },
    draftSections: { type: mongoose.Schema.Types.Mixed, default: {} },
    publishedSections: { type: mongoose.Schema.Types.Mixed, default: null },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    publishedAt: { type: Date, default: null },
    updatedBy: { type: String, default: "admin" },
    publishedBy: { type: String, default: null },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.models.CmsContent ||
  mongoose.model("CmsContent", CmsContentSchema);
