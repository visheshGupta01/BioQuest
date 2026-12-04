import mongoose from "mongoose";

const CrmActivitySchema = new mongoose.Schema({
  entityType: { type: String, enum: ["customer", "enquiry", "booking"], required: true, index: true },
  entityId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  action: { type: String, required: true, maxlength: 80 },
  description: { type: String, required: true, maxlength: 500 },
  performedBy: { type: String, maxlength: 254, default: "" },
}, { timestamps: true });

CrmActivitySchema.index({ createdAt: -1 });
export default mongoose.models.CrmActivity || mongoose.model("CrmActivity", CrmActivitySchema);
