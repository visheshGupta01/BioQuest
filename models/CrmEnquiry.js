import mongoose from "mongoose";

const CrmEnquirySchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "CrmCustomer", required: true, index: true },
  subject: { type: String, trim: true, maxlength: 160, default: "General enquiry" },
  message: { type: String, trim: true, maxlength: 2000, default: "" },
  source: { type: String, trim: true, maxlength: 80, default: "Website" },
  status: { type: String, enum: ["new", "contacted", "follow_up", "converted", "closed"], default: "new", index: true },
  priority: { type: String, enum: ["low", "normal", "high"], default: "normal" },
  assignedTo: { type: String, trim: true, maxlength: 120, default: "" },
  notes: [{ body: { type: String, required: true, trim: true, maxlength: 1000 }, createdBy: String, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true });

CrmEnquirySchema.index({ status: 1, createdAt: -1 });
export default mongoose.models.CrmEnquiry || mongoose.model("CrmEnquiry", CrmEnquirySchema);
