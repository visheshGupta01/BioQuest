import mongoose from "mongoose";

const CrmCustomerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  phone: { type: String, required: true, trim: true, maxlength: 24, index: true },
  email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
  source: { type: String, trim: true, maxlength: 80, default: "Website" },
  lastContactAt: { type: Date, default: Date.now },
}, { timestamps: true });

CrmCustomerSchema.index({ phone: 1 }, { unique: true });

export default mongoose.models.CrmCustomer || mongoose.model("CrmCustomer", CrmCustomerSchema);
