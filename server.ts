import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { PRESET_SAMPLES, ICD10_DATABASE, SpecialtyType, SPECIALTIES, generateLocalSimulatedResult } from "./src/data/medicalData.js";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization function to prevent crash if key is missing on startup
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing. Please add it via Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// 1. Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// 2. Main Clinical Process Pipeline
app.post("/api/clinical/process", async (req, res) => {
  try {
    const { transcript, selectedSpecialty } = req.body;

    if (!transcript || typeof transcript !== "string" || transcript.trim().length === 0) {
      return res.status(400).json({ error: "Transcript is required and must be a non-empty string." });
    }

    const hasApiKey = !!process.env.GEMINI_API_KEY;

    if (!hasApiKey) {
      console.log("No GEMINI_API_KEY detected. Running intelligent local clinical simulation fallback on the server...");
      const simulated = generateLocalSimulatedResult(transcript, selectedSpecialty || null);
      
      const payload = {
        success: true,
        specialty: simulated.specialty,
        urgency: simulated.urgency,
        chiefComplaint: simulated.chiefComplaint,
        soap: {
          subjective: simulated.soap.subjective || "",
          objective: simulated.soap.objective || "",
          assessment: simulated.soap.assessment || "",
          plan: simulated.soap.plan || ""
        },
        clinicalAlerts: simulated.clinicalAlerts || [],
        icd10Codes: simulated.icd10Codes || [],
        isOfflineSimulated: true,
        retrievedSample: {
          specialty: simulated.specialty,
          chiefComplaint: simulated.chiefComplaint
        }
      };

      // Add a slight delay to simulate real network/AI pipeline timing for natural UI feel
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return res.json(payload);
    }

    let ai = getGeminiClient();

    console.log("Starting clinical notes processing pipeline with active Gemini AI...");

    // ==========================================
    // STEP 1 & 2: CLASSIFY & RETRIEVE MATCHING SAMPLE
    // ==========================================
    console.log("Step 1: Classifying transcript...");
    const classificationResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are an expert medical triage agent. Analyze the following doctor-patient transcript and categorize it.

Transcript:
"${transcript}"`,
      config: {
        systemInstruction: `Classify the medical transcript.
You must categorize it into exactly one of these specialties: Cardiology, Orthopedics, Pediatrics, Psychiatry, General Medicine.
Determine the clinical urgency level as low, medium, or high.
Extract a brief chief complaint (maximum 10 words).`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            specialty: {
              type: Type.STRING,
              description: "Must be exactly one of: Cardiology, Orthopedics, Pediatrics, Psychiatry, General Medicine"
            },
            urgency: {
              type: Type.STRING,
              description: "Must be exactly: low, medium, or high"
            },
            chiefComplaint: {
              type: Type.STRING,
              description: "Short summary of patient's chief complaint (10 words max)"
            }
          },
          required: ["specialty", "urgency", "chiefComplaint"]
        }
      }
    });

    let classification;
    try {
      classification = JSON.parse(classificationResponse.text || "{}");
    } catch (e) {
      console.warn("Failed to parse classification JSON, using fallbacks:", e);
      classification = {
        specialty: "General Medicine",
        urgency: "low",
        chiefComplaint: "General medical inquiry"
      };
    }

    // Map and validate specialty
    let matchedSpecialty: SpecialtyType = "General Medicine";
    const foundSpecialty = SPECIALTIES.find(
      (s) => s.toLowerCase() === (classification.specialty || "").toString().toLowerCase().trim()
    );
    if (foundSpecialty) {
      matchedSpecialty = foundSpecialty;
    }

    // Step 2: Retrieve matched style reference from local data
    console.log(`Step 2: Retrieving style reference sample for: ${matchedSpecialty}`);
    const styleSample = PRESET_SAMPLES[matchedSpecialty];

    // ==========================================
    // STEP 3 & 4: GENERATE SOAP NOTE & VALIDATE
    // ==========================================
    console.log("Step 3: Generating structured SOAP note...");
    const soapResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate a professional, structured medical SOAP note based on the clinical transcript provided.
Use the matched reference style sample below as a guideline for formatting, tone, clinical terminology, and detail level.

---
REFERENCE STYLE SOAP NOTE FOR ${matchedSpecialty.toUpperCase()}:
Subjective: ${styleSample.soap.subjective}
Objective: ${styleSample.soap.objective}
Assessment: ${styleSample.soap.assessment}
Plan: ${styleSample.soap.plan}

---
ACTUAL DOCTOR-PATIENT TRANSCRIPT TO PROCESS:
"${transcript}"`,
      config: {
        systemInstruction: `You are an expert clinical scribe and clinical decision support system. 
Generate a comprehensive SOAP note from the transcript and provide smart, proactive clinical alerts and recommendations to keep the physician more informed.
- 'subjective': patient history, symptoms, onset, duration, severity, history of present illness.
- 'objective': vital signs, physical exam findings, observations, or any labs/imaging mentioned in the transcript. If none are explicitly mentioned, write 'Vitals/Physical exam not recorded in transcript.' or summarize observations of the patient.
- 'assessment': clinical impressions, potential diagnoses, and chronic disease status.
- 'plan': management, medications (dose, route, frequency), referrals, lifestyle counseling, and follow-up.
- 'clinicalAlerts': Suggest specific blood work or laboratory diagnostics required, alongside proactive tips, considerations, or safety nets the physician might not have thought about at the moment.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subjective: { type: Type.STRING, description: "Subjective section of the SOAP note" },
            objective: { type: Type.STRING, description: "Objective section of the SOAP note" },
            assessment: { type: Type.STRING, description: "Assessment section of the SOAP note" },
            plan: { type: Type.STRING, description: "Plan section of the SOAP note" },
            clinicalAlerts: {
              type: Type.ARRAY,
              description: "Proactive laboratory/blood work suggestions and diagnostic clinical tips the doctor should keep in mind.",
              items: {
                type: Type.OBJECT,
                properties: {
                  item: { type: Type.STRING, description: "The name of the blood test, laboratory work, or proactive clinical suggestion." },
                  type: { type: Type.STRING, description: "Must be exactly 'bloodwork' for laboratory tests, or 'proactive' for clinical considerations/differential diagnoses." },
                  rationale: { type: Type.STRING, description: "Brief justification or reasoning explaining why this is crucial to keep the physician informed." }
                },
                required: ["item", "type", "rationale"]
              }
            }
          },
          required: ["subjective", "objective", "assessment", "plan", "clinicalAlerts"]
        }
      }
    });

    let soapNote;
    try {
      soapNote = JSON.parse(soapResponse.text || "{}");
    } catch (e) {
      console.error("Failed to parse SOAP note JSON:", e);
      // Step 4: Validate schema - If it fails, warning is flagged, preserve raw transcript
      soapNote = {
        subjective: "Failed to generate structured note. Please review raw transcript below.",
        objective: "Physical exam findings unavailable.",
        assessment: "Incomplete generation.",
        plan: "Please consult raw transcript.",
        clinicalAlerts: [],
        isMalformed: true
      };
    }

    // ==========================================
    // STEP 5: SUGGEST ICD-10 CODES
    // ==========================================
    console.log(`Step 5: Suggesting ICD-10 codes from filtered ${matchedSpecialty} list...`);
    const specialtyCodes = ICD10_DATABASE[matchedSpecialty] || [];
    
    const icd10Response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are a clinical coding auditor. Match the Assessment section of the SOAP note to the most appropriate ICD-10 codes from the allowed specialty list.
 
Assessment Section:
"${soapNote.assessment || ""}"
 
Allowed ICD-10 Codes for ${matchedSpecialty}:
${JSON.stringify(specialtyCodes, null, 2)}`,
      config: {
        systemInstruction: `Analyze the SOAP Assessment and suggest the top 3 most relevant ICD-10 codes from the provided list.
For each code, provide a confidence score between 0.0 and 1.0. High confidence (>=0.70) is for clear diagnoses matches. Low confidence (<0.70) is for tentative or weak matches.
Also provide a short 1-2 sentence clinical justification.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              code: { type: Type.STRING, description: "The matching ICD-10 code" },
              description: { type: Type.STRING, description: "Brief description of the diagnosis" },
              confidence: { type: Type.NUMBER, description: "Floating-point confidence score between 0.0 and 1.0" },
              justification: { type: Type.STRING, description: "Brief clinical explanation" }
            },
            required: ["code", "description", "confidence", "justification"]
          }
        }
      }
    });

    let suggestedCodes = [];
    try {
      suggestedCodes = JSON.parse(icd10Response.text || "[]");
      // Post-process to ensure it flags low-confidence or matches schema
      suggestedCodes = suggestedCodes.map((item: any) => {
        const confidence = parseFloat(item.confidence) || 0.5;
        return {
          code: item.code || "Unspecified",
          description: item.description || "Unspecified diagnosis",
          confidence: Math.min(1.0, Math.max(0.0, confidence)),
          justification: item.justification || "Suggested based on clinical assessment.",
          requiresReview: confidence < 0.70
        };
      });
    } catch (e) {
      console.warn("Failed to parse ICD-10 code recommendations:", e);
      // Fallback to top codes from database with low confidence to flag for review
      suggestedCodes = specialtyCodes.slice(0, 2).map((c) => ({
        ...c,
        confidence: 0.65,
        justification: "Automatic fallback recommendation. Please manually review.",
        requiresReview: true
      }));
    }

    // Build final combined response
    const payload = {
      success: true,
      specialty: matchedSpecialty,
      urgency: classification.urgency || "low",
      chiefComplaint: classification.chiefComplaint || "Routine Consult",
      soap: {
        subjective: soapNote.subjective || "",
        objective: soapNote.objective || "",
        assessment: soapNote.assessment || "",
        plan: soapNote.plan || ""
      },
      clinicalAlerts: soapNote.clinicalAlerts || [],
      icd10Codes: suggestedCodes,
      retrievedSample: {
        specialty: styleSample.specialty,
        chiefComplaint: styleSample.chiefComplaint
      }
    };

    console.log("Processing pipeline completed successfully!");
    res.json(payload);

  } catch (err: any) {
    console.error("Clinical processing pipeline encountered an error:", err);
    res.status(500).json({
      error: "Processing Error",
      message: err.message || "An unexpected error occurred during transcription processing."
    });
  }
});

// 3. Vite development server / production routing setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode serving static dist/...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ClinicalNotes AI server running on http://localhost:${PORT}`);
  });
}

startServer();
