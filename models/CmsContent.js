import mongoose from "mongoose";

const CmsContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    sections: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: {},
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    publishedAt: { type: Date, default: null },
    updatedBy: { type: String, default: "admin" },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.models.CmsContent ||
  mongoose.model("CmsContent", CmsContentSchema);
