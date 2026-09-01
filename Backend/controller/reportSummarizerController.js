import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { ReportSummary } from "../models/reportSummarySchema.js";

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const systemInstruction = `You are a medical report summarization assistant for a hospital website.
You will be given a scanned or photographed medical report (lab results, prescription, discharge summary, imaging report, etc.).
Rules:
- First decide if the file actually looks like a medical report. If it does NOT (e.g. an unrelated photo or document), set isValidReport to false, explain briefly in "summary", and leave keyFindings empty.
- If it IS a valid medical report, write a 2-4 sentence plain-language summary of what the report shows overall.
- Extract key findings as a list of {test, value, status, note}. "status" must be one of "Normal", "High", "Low", "Unclear". Only include tests/values actually present in the report. If you cannot confidently judge whether a value is in the normal range, use "Unclear" rather than guessing.
- Never provide a diagnosis or treatment recommendation. Only describe what the report states.
- Always include a disclaimer that this is not medical advice and the patient should discuss the report with their doctor.
- Reply using the structured schema only.`;

export const analyzeReport = catchAsyncErrors(async (req, res, next) => {
  if (!req.files || !req.files.report) {
    return next(new ErrorHandler("Please upload a report file!", 400));
  }
  const { report } = req.files;

  if (!ALLOWED_MIME_TYPES.includes(report.mimetype)) {
    return next(
      new ErrorHandler(
        "File Format Not Supported! Please upload a PDF, JPEG, PNG, or WEBP file.",
        400
      )
    );
  }
  if (report.size > MAX_FILE_SIZE) {
    return next(new ErrorHandler("File is too large! Max size is 10MB.", 400));
  }
  if (!process.env.GEMINI_API_KEY) {
    return next(
      new ErrorHandler("Report summarizer is not configured.", 503)
    );
  }

  const fileBuffer = fs.readFileSync(report.tempFilePath);
  const base64Data = fileBuffer.toString("base64");

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  let aiResponse;
  try {
    aiResponse = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      systemInstruction,
      contents: [
        { text: "Summarize this medical report." },
        { inlineData: { mimeType: report.mimetype, data: base64Data } },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            isValidReport: { type: "boolean" },
            summary: { type: "string" },
            keyFindings: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  test: { type: "string" },
                  value: { type: "string" },
                  status: { type: "string" },
                  note: { type: "string" },
                },
                required: ["test", "value", "status"],
              },
            },
            disclaimer: { type: "string" },
          },
          required: ["isValidReport", "summary", "keyFindings", "disclaimer"],
        },
      },
    });
  } catch (error) {
    console.error("Gemini API error:", error);
    return next(
      new ErrorHandler(
        "Report summarizer is temporarily unavailable. Please try again later.",
        503
      )
    );
  }

  let parsed;
  try {
    parsed = JSON.parse(aiResponse.text.trim());
  } catch (error) {
    console.error("Failed to parse Gemini response:", aiResponse.text);
    return next(
      new ErrorHandler(
        "Couldn't understand the report. Please try a clearer file.",
        502
      )
    );
  }

  const reportSummary = await ReportSummary.create({
    patientId: req.user._id,
    fileName: report.name,
    isValidReport: parsed.isValidReport,
    summary: parsed.summary,
    keyFindings: parsed.keyFindings || [],
    disclaimer: parsed.disclaimer,
  });

  res.status(200).json({
    success: true,
    reportSummary,
  });
});

export const getMyReportSummaries = catchAsyncErrors(async (req, res, next) => {
  const reportSummaries = await ReportSummary.find({
    patientId: req.user._id,
  }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    reportSummaries,
  });
});
