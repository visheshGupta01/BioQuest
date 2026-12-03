import mongoose from "mongoose";

const CrmBookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "CrmCustomer", required: true, index: true },
  service: { type: String, required: true, trim: true, maxlength: 160 },
  appointmentAt: { type: Date, required: true, index: true },
  status: { type: String, enum: ["requested", "confirmed", "completed", "cancelled", "no_show"], default: "requested", index: true },
  source: { type: String, trim: true, maxlength: 80, default: "Admin" },
  instructions: { type: String, trim: true, maxlength: 500, default: "" },
  notes: [{ body: { type: String, required: true, trim: true, maxlength: 1000 }, createdBy: String, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true });

CrmBookingSchema.index({ appointmentAt: 1, status: 1 });
export default mongoose.models.CrmBooking || mongoose.model("CrmBooking", CrmBookingSchema);
