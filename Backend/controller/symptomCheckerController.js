import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { User } from "../models/userSchema.js";
import {
  GROQ_TEXT_MODEL,
  groqJsonChat,
  stripJsonFences,
} from "../utils/groqClient.js";

export const askSymptomChecker = catchAsyncErrors(async (req, res, next) => {
  const { symptoms } = req.body;
  if (!symptoms || !symptoms.trim()) {
    return next(new ErrorHandler("Please describe your symptoms!", 400));
  }
  if (!process.env.GROQ_API_KEY) {
    return next(
      new ErrorHandler(
        "Symptom checker is not configured. Please select a department manually.",
        503
      )
    );
  }

  const doctors = await User.find({ role: "Doctor" }).select(
    "firstName lastName doctorDepartment experience docAvatar"
  );

  if (doctors.length === 0) {
    return next(
      new ErrorHandler("No doctors are registered yet. Please try again later.", 503)
    );
  }

  const doctorDirectory = doctors.map((doctor) => ({
    firstName: doctor.firstName,
    lastName: doctor.lastName,
    department: doctor.doctorDepartment,
    experience: doctor.experience ?? null,
  }));

  const departments = [...new Set(doctorDirectory.map((d) => d.department))];

  const systemInstruction = `You are a medical triage assistant for a hospital website.
Rules:
- You are given the hospital's real department list and real doctor directory. Only ever recommend a department from the given list and doctors from the given directory.
- Never invent doctors or departments that are not in the data provided.
- Recommend 1 to 3 doctors from the single most relevant department for the patient's described symptoms. If multiple departments seem relevant, pick the single best match.
- Explain likely common causes and typical symptoms in plain, simple, non-alarming language. Keep it general, not a diagnosis.
- Always make clear this is not a medical diagnosis.
- Reply with STRICTLY valid JSON only. No markdown code fences, no extra commentary before or after the JSON.
- JSON shape:
{
  "department": "<one department name from the list>",
  "recommendedDoctors": [{"firstName": "...", "lastName": "..."}],
  "explanation": "<2-4 sentences on likely causes/symptoms, plain language>",
  "disclaimer": "<short reminder that this is not a diagnosis and to consult the doctor>"
}`;

  const userContent = `Available departments: ${JSON.stringify(departments)}

Doctor directory: ${JSON.stringify(doctorDirectory)}

Patient's described symptoms: "${symptoms.trim()}"`;

  let aiText;
  try {
    aiText = await groqJsonChat({
      model: GROQ_TEXT_MODEL,
      system: systemInstruction,
      userContent,
    });
  } catch (error) {
    console.error("Groq API error:", error?.status, error?.message);
    return next(
      new ErrorHandler(
        "Symptom checker is temporarily unavailable. Please select a department manually.",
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
        "Couldn't understand the assistant's response. Please try rephrasing your symptoms.",
        502
      )
    );
  }

  const matchedDepartment = departments.includes(parsed.department)
    ? parsed.department
    : null;

  const recommendedDoctors = (parsed.recommendedDoctors || [])
    .map((rec) =>
      doctors.find(
        (doctor) =>
          doctor.firstName === rec.firstName && doctor.lastName === rec.lastName
      )
    )
    .filter(Boolean);

  res.status(200).json({
    success: true,
    department: matchedDepartment,
    doctors: recommendedDoctors,
    explanation: parsed.explanation || "",
    disclaimer:
      parsed.disclaimer ||
      "This is not a medical diagnosis. Please consult the recommended doctor to confirm your condition.",
  });
});
