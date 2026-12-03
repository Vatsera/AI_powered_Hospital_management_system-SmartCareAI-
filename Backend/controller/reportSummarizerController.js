import fs from "fs";
import { PDFParse } from "pdf-parse";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { ReportSummary } from "../models/reportSummarySchema.js";
import {
  GROQ_TEXT_MODEL,
  GROQ_VISION_MODEL,
  groqJsonChat,
  stripJsonFences,
} from "../utils/groqClient.js";

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
// Groq rejects base64 images larger than 4MB once encoded (~3MB raw).
const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
const MAX_PDF_TEXT_CHARS = 30000;

const systemInstruction = `You are a medical report summarization assistant for a hospital website.
You will be given a scanned or photographed medical report (lab results, prescription, discharge summary, imaging report, etc.).
Rules:
- First decide if the file actually looks like a medical report. If it does NOT (e.g. an unrelated photo or document), set isValidReport to false, explain briefly in "summary", and leave keyFindings empty.
- If it IS a valid medical report, write a 2-4 sentence plain-language summary of what the report shows overall.
- Extract key findings as a list of {test, value, status, note}. "status" must be one of "Normal", "High", "Low", "Unclear". Only include tests/values actually present in the report. If you cannot confidently judge whether a value is in the normal range, use "Unclear" rather than guessing.
- Never provide a diagnosis or treatment recommendation. Only describe what the report states.
- Always include a disclaimer that this is not medical advice and the patient should discuss the report with their doctor.
- Reply with STRICTLY valid JSON only, no markdown fences or extra text, in exactly this shape:
{
  "isValidReport": true,
  "summary": "<2-4 sentence plain-language summary>",
  "keyFindings": [{"test": "...", "value": "...", "status": "Normal|High|Low|Unclear", "note": "..."}],
  "disclaimer": "<short reminder this is not medical advice>"
}`;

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
  if (!process.env.GROQ_API_KEY) {
    return next(
      new ErrorHandler("Report summarizer is not configured.", 503)
    );
  }

  const isPdf = report.mimetype === "application/pdf";
  if (!isPdf && report.size > MAX_IMAGE_SIZE) {
    return next(
      new ErrorHandler("Image is too large! Max image size is 3MB.", 400)
    );
  }

  const fileBuffer = fs.readFileSync(report.tempFilePath);

  let model;
  let userContent;
  if (isPdf) {
    let pdfText = "";
    const parser = new PDFParse({ data: fileBuffer });
    try {
      pdfText = ((await parser.getText()).text || "").trim();
    } catch (error) {
      console.error("PDF parse error:", error);
    } finally {
      await parser.destroy();
    }
    if (pdfText.replace(/\s/g, "").length < 20) {
      return next(
        new ErrorHandler(
          "Couldn't read text from this PDF (it may be a scanned image). Please upload a photo/screenshot of the report instead.",
          400
        )
      );
    }
    model = GROQ_TEXT_MODEL;
    userContent = `Summarize this medical report. Extracted report text:\n\n${pdfText.slice(0, MAX_PDF_TEXT_CHARS)}`;
  } else {
    model = GROQ_VISION_MODEL;
    userContent = [
      { type: "text", text: "Summarize this medical report." },
      {
        type: "image_url",
        image_url: {
          url: `data:${report.mimetype};base64,${fileBuffer.toString("base64")}`,
        },
      },
    ];
  }

  let aiText;
  try {
    aiText = await groqJsonChat({ model, system: systemInstruction, userContent });
  } catch (error) {
    console.error("Groq API error:", error?.status, error?.message);
    return next(
      new ErrorHandler(
        "Report summarizer is temporarily unavailable. Please try again later.",
        503
      )
    );
  }

  let parsed;
  try {
    parsed = JSON.parse(stripJsonFences(aiText));
  } catch (error) {
    console.error("Failed to parse Groq response:", aiText);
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
