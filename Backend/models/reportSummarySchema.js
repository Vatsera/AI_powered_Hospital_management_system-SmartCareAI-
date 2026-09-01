import mongoose from "mongoose";

const reportSummarySchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  isValidReport: {
    type: Boolean,
    default: true,
  },
  summary: {
    type: String,
    required: true,
  },
  keyFindings: [
    {
      test: String,
      value: String,
      status: String,
      note: String,
    },
  ],
  disclaimer: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const ReportSummary = mongoose.model(
  "ReportSummary",
  reportSummarySchema
);
