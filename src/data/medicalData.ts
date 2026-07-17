export interface SOAPNote {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export interface MedicalSample {
  specialty: string;
  urgency: 'low' | 'medium' | 'high';
  chiefComplaint: string;
  transcript: string;
  soap: SOAPNote;
}

export interface ICD10Code {
  code: string;
  description: string;
  confidenceThreshold?: number; // threshold below which to flag for physician review, typically 0.70
}

export const SPECIALTIES = [
  'Cardiology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'General Medicine'
] as const;

export type SpecialtyType = typeof SPECIALTIES[number];

export const PRESET_SAMPLES: Record<SpecialtyType, MedicalSample> = {
  Cardiology: {
    specialty: 'Cardiology',
    urgency: 'high',
    chiefComplaint: 'Substernal chest pain radiating to left arm',
    transcript: `Doctor: Hello Mr. Vance, what brings you in today?
Patient: Hi doctor. I've been having this really tight, squeezing chest pain since yesterday evening. It starts right behind my breastbone and feels like a heavy weight.
Doctor: I see. Does the pain stay there, or does it move anywhere?
Patient: It actually spreads up to my neck and down my left arm, especially when I walk up stairs.
Doctor: Any other symptoms? Shortness of breath, sweating, or nausea?
Patient: Yes, I get winded very quickly and cold sweats when it happens. It lasts about 10-15 minutes, then gets a bit better if I sit down and rest.
Doctor: Let's check your history. Any high blood pressure or cholesterol?
Patient: Yes, I take lisinopril for blood pressure, and my cholesterol has been high but I haven't been taking the statin lately because it upset my stomach.
Doctor: Alright, we will run an ECG immediately and check your blood pressure.
Patient: Okay, thank you.`,
    soap: {
      subjective: `62-year-old male with a history of hypertension and hyperlipidemia presents with acute substernal chest pain described as tight and squeezing. The pain radiates to the neck and left arm, exacerbated by exertion (climbing stairs) and partially relieved by rest. Each episode lasts approximately 10-15 minutes and is accompanied by exertional dyspnea and diaphoresis. Adherence to anti-hypertensive medication is reported; however, the patient has discontinued statin therapy due to gastrointestinal side effects.`,
      objective: `Vital Signs: Temp 98.6 F, BP 148/92 mmHg, HR 88 bpm (regular), RR 18 bpm, SpO2 96% on room air.
General: Patient is alert but appears anxious and in mild discomfort.
Cardiovascular: Normal S1 and S2; regular rate and rhythm; no murmurs, gallops, or rubs. Peripheral pulses intact. No jugular venous distention.
Pulmonary: Lungs clear to bilateral auscultation; no wheezing, rales, or rhonchi.
Electrocardiogram (ECG): Normal sinus rhythm at 88 bpm with non-specific ST-segment and T-wave abnormalities in lateral leads. No acute ST elevations or deep Q waves.`,
      assessment: `1. Angina pectoris, suspected unstable angina given chest tightness radiating to the left arm with exertional onset.
2. Essential hypertension, uncontrolled.
3. Hyperlipidemia, non-compliant with statin therapy.`,
      plan: `1. Emergency Department referral if pain worsens or becomes continuous.
2. Schedule outpatient myocardial perfusion imaging (nuclear stress test) or echocardiogram.
3. Initiate Aspirin 81 mg PO daily.
4. Prescribe Nitroglycerin 0.4 mg SL tablets, 1 tablet PRN chest pain every 5 minutes (max 3 doses), advise to call 911 if pain persists after first dose.
5. Discontinue previous statin; initiate Atorvastatin 20 mg PO daily (different class/agent) to improve tolerance, and schedule lipid panel in 6 weeks.
6. Continue Lisinopril 20 mg daily; monitor BP closely.`
    }
  },
  Orthopedics: {
    specialty: 'Orthopedics',
    urgency: 'medium',
    chiefComplaint: 'Right ankle pain and inability to bear weight after fall',
    transcript: `Doctor: Good morning. Let's look at that right leg. What happened?
Patient: Hi. I was running on a trail yesterday and stepped on a loose rock. My foot turned completely inward, and I fell. I heard a loud popping sound.
Doctor: Ouch. Were you able to walk on it afterwards?
Patient: No, not at all. It hurts terribly to put any weight on it. My husband had to carry me to the car.
Doctor: Is the pain in a specific spot?
Patient: It's mostly on the outer side of the ankle. It swelled up almost immediately and started turning purple last night.
Doctor: Any numbness or tingling in your toes?
Patient: No, the toes feel normal, just very swollen and throbbing.
Doctor: Okay. Let me examine the ankle. I will press gently along the bone and the ligaments. Tell me where it hurts.
Patient: Ah! Right there on the soft spot in front of the outer ankle bone. That's very tender.
Doctor: Okay, tenderness over the anterior talofibular ligament. The bone itself is sore but not as excruciating. Let's get an X-ray to make sure it's not fractured.`,
    soap: {
      subjective: `28-year-old female presents with acute right ankle pain and swelling following an inversion injury while trail running yesterday. Reports hearing a "popping" sound at the time of injury. She was immediately unable to bear weight. Pain is localized to the lateral aspect of the ankle. Denies numbness or tingling in the distal extremity.`,
      objective: `General: Alert and oriented, in moderate pain when moving the ankle.
Right Ankle Exam:
- Inspection: Marked edema and extensive ecchymosis localized to the lateral malleolus and lateral dorsum of the foot. No gross deformities or open wounds.
- Palpation: Exquisite tenderness over the anterior talofibular ligament (ATFL) and calcaneofibular ligament (CFL). Moderate tenderness over the lateral malleolus, but no bone crepitus. Tenderness along the proximal fibula is absent.
- Range of Motion: Limited active and passive inversion and plantarflexion due to pain. Dorsiflexion and eversion are mildly limited.
- Neurovascular: Dorsalis pedis and posterior tibial pulses are 2+ and symmetric. Sensation is fully intact to light touch in all digital distributions. Capillary refill < 2 seconds in all toes.`,
      assessment: `1. Right ankle sprain, suspected Grade II (moderate tear of ATFL and partial CFL).
2. Rule out lateral malleolus fracture.`,
      plan: `1. Obtain 3-view X-ray of the right ankle (AP, Lateral, Mortise) to rule out fracture.
2. Implement RICE protocol: Rest (strict non-weight bearing), Ice (15-20 min every 2 hours), Compression (apply ACE wrap), Elevation (above heart level).
3. Provide crutches and fitting for a removable CAM boot or heavy-duty stirrup ankle brace.
4. Prescribe Ibuprofen 600 mg PO every 6 hours PRN for pain and inflammation (with food).
5. Follow up in orthopedic clinic in 10-14 days for re-evaluation once swelling subsides.`
    }
  },
  Pediatrics: {
    specialty: 'Pediatrics',
    urgency: 'low',
    chiefComplaint: 'Fever, runny nose, and dry cough for 3 days',
    transcript: `Doctor: Hello! And who do we have here? This is Leo?
Mother: Yes, this is Leo. He's 4 years old.
Doctor: Hi Leo! I like your dinosaur shirt. Mom, tell me what's been going on with him.
Mother: He's had a fever for three days now. It goes up to about 101.5 but comes down when I give him Tylenol. He also has a really runny nose with clear mucus, and this dry, hacking cough that keeps him up at night.
Doctor: Is he drinking fluids? Eating alright?
Mother: He's refusing solid food, but he is drinking apple juice and water. He seems a bit more tired than usual, mostly wanting to cuddle.
Doctor: Any pulling at his ears, or complaining of a sore throat?
Mother: He hasn't pulled his ears, but he complained that his throat hurt when swallowing juice this morning. No vomiting or diarrhea.
Doctor: Okay, let's listen to your chest, Leo. Take a deep breath like a big bear! Good. Throat looks a bit red, but ears look great and his lungs are nice and clear.`,
    soap: {
      subjective: `4-year-old male, accompanied by mother, presents with a 3-day history of subjective fever (measured up to 101.5 F at home, responsive to antipyretics), rhinorrhea with clear nasal discharge, and a dry, spasmodic nocturnal cough. Mother reports decreased appetite for solid foods but adequate fluid intake (water and juice). Patient complains of mild sore throat on swallowing. No otalgia, congestion, vomiting, or diarrhea reported.`,
      objective: `Vital Signs: Temp 100.2 F (tympanic), HR 112 bpm, RR 22 bpm, SpO2 99% on room air.
General: Active, cooperative, well-hydrated, clinging to mother but smiling and responsive.
HEENT: Normocephalic. Tympanic membranes clear, translucent, with normal light reflex bilaterally. Nares show patent passages with clear rhinorrhea. Pharynx is mildly erythematous without tonsillar hypertrophy, exudates, or petechiae. No cervical lymphadenopathy.
Cardiovascular: Regular rate and rhythm; no murmurs.
Pulmonary: Symmetric chest expansion. Lungs clear to auscultation bilaterally; no wheezing, rales, or rhonchi. Good air entry throughout. No intercostal retractions or nasal flaring.`,
      assessment: `1. Acute viral upper respiratory infection (URI) / nasopharyngitis.
2. Acute pharyngitis, likely viral.
3. Fever, benign viral origin.`,
      plan: `1. Supportive care and symptomatic relief. No antibiotics indicated for viral etiology.
2. Continue Acetaminophen (Tylenol) 160 mg/5 mL: 5 mL PO every 4-6 hours PRN for fever or sore throat discomfort.
3. Recommend cool-mist humidifier in bedroom to loosen secretions and soothe nocturnal cough.
4. Use saline nasal drops and gentle suctioning before meals and bedtime.
5. Encourage oral hydration with frequent small sips of water, apple juice, or popsicles.
6. Educate mother on warning signs requiring immediate return: increased work of breathing (retractions, wheezing), fever lasting > 5 days, lethargy, or inability to keep fluids down.`
    }
  },
  Psychiatry: {
    specialty: 'Psychiatry',
    urgency: 'medium',
    chiefComplaint: 'Depressed mood, fatigue, and insomnia for 1 month',
    transcript: `Doctor: Welcome. Please tell me what's been on your mind lately.
Patient: Thank you. Honestly, I've just been feeling really down and empty for the last four or five weeks. I don't have any energy left.
Doctor: I'm sorry to hear that. Have you lost interest in things you usually enjoy?
Patient: Yes, completely. I used to paint and hike every weekend, but now my brushes just sit there. I haven't gone outside in weeks. I just lay in bed.
Doctor: How has your sleep been?
Patient: Terrible. I'm exhausted, but I lie awake for hours tossing and turning. My mind just races with worries about my job and feeling like I'm failing at everything.
Doctor: Any changes in appetite or weight?
Patient: I've had to force myself to eat. I think I've lost about five pounds this month.
Doctor: These are very heavy feelings. Do you ever have thoughts that life isn't worth living, or thoughts of hurting yourself?
Patient: No, I don't want to die or hurt myself. I just want this heavy fog to lift. I want to feel normal again.
Doctor: I understand. We can work together to help lift that fog. Let's discuss some options, including therapy and medications.`,
    soap: {
      subjective: `35-year-old female presents with a 4-to-5-week history of persistent depressed mood, profound fatigue, anhedonia (loss of interest in painting and hiking), and severe sleep-onset insomnia. Reports feelings of worthlessness and excessive worry related to occupational performance. Reports decreased appetite with a documented 5 lb weight loss over the past month. Denies active or passive suicidal ideation, intent, or plan. Denies history of manic or hypomanic episodes.`,
      objective: `Mental Status Examination:
- Appearance: Alert, neatly dressed, though exhibits slouched posture and minimal eye contact.
- Behavior: Psychomotor retardation is mildly present; movements are slow. No tics or tremors.
- Speech: Soft-spoken, slow rate, normal articulation.
- Affect: Constricted and dysphoric, congruent with reported mood.
- Mood: Patient describes mood as "down, empty, and foggy."
- Thought Process: Linear, logical, and highly organized, though focused on negative themes.
- Thought Content: Themes of inadequacy, self-doubt, and job anxiety. No suicidal or homicidal ideation, plans, or intent. No delusional thinking.
- Perception: No auditory or visual hallucinations.
- Cognition: Oriented to person, place, time, and situation. Memory and concentration appear grossly intact.
- Judgment/Insight: Fair insight into depressive symptoms; receptive to treatment planning.`,
      assessment: `1. Major Depressive Disorder (MDD), single episode, moderate severity (F32.1).
2. Sleep-onset insomnia secondary to major depression and anxiety.`,
      plan: `1. Initiate Pharmacotherapy: Prescribe Sertraline (Zoloft) 25 mg PO daily for 7 days, then increase to 50 mg PO daily. Discussed potential side effects (mild nausea, initial increased anxiety, headache) and delayed onset of benefit (4-6 weeks).
2. Referral for Psychotherapy: Coordinate referral for Cognitive Behavioral Therapy (CBT) focusing on depressive cognitive distortions and behavioral activation.
3. Sleep Hygiene Counseling: Avoid screens 1 hour before bed, maintain a consistent wake time, and reserve bed strictly for sleep.
4. Crisis Safety Plan: Provided crisis hotline details (988) and instructed patient to present to the nearest emergency room if suicidal thoughts arise.
5. Follow-Up: Schedule return visit in 2 weeks to monitor medication tolerance, safety, and adherence.`
    }
  },
  'General Medicine': {
    specialty: 'General Medicine',
    urgency: 'low',
    chiefComplaint: 'Routine follow-up for Type 2 Diabetes',
    transcript: `Doctor: Good afternoon, Arthur. It's been about six months. How have things been going with your diabetes?
Patient: Hi doctor. Overall, okay, I think. I've been trying to keep up with my walking, usually about 20-30 minutes three times a week.
Doctor: Excellent. Are you checking your blood sugars at home?
Patient: Yes, I prick my finger a couple of times a week in the mornings. They usually run between 140 and 160.
Doctor: Okay, a little elevated, but consistent. Any issues with your feet? Tingling, numbness, or sores that won't heal?
Patient: No, my feet feel fine. I make sure to wash and dry them every day like you told me. No cuts or blisters.
Doctor: Perfect. Any blurred vision or frequent urination lately?
Patient: No, my vision is the same, and urination is normal.
Doctor: Are you still taking your Metformin twice a day?
Patient: Yes, I take one 1000mg pill with breakfast and one with dinner. I haven't missed any doses.
Doctor: Great. Let's do a quick physical exam, test your foot sensation with this little monofilament wire, and order a blood draw for your A1c.`,
    soap: {
      subjective: `54-year-old male with a history of Type 2 Diabetes Mellitus presents for routine 6-month follow-up. Reports home capillary blood glucose readings ranging from 140 to 160 mg/dL, primarily fasting. Adheres to Metformin 1000 mg twice daily with meals. Reports walking 20-30 minutes three times per week. Denies symptoms of neuropathy (numbness, tingling, burning), visual disturbances, polyuria, polydipsia, or foot ulcers.`,
      objective: `Vital Signs: BP 128/76 mmHg, HR 72 bpm, Temp 98.2 F, Weight 198 lbs (stable).
General: Well-nourished, pleasant male in no acute distress.
Cardiovascular: Regular rate and rhythm, normal S1 and S2, no murmurs or peripheral edema.
Neurological: Sensation to light touch, vibration, and proprioception is fully intact in bilateral upper and lower extremities.
Bilateral Foot Exam:
- Inspection: No erythema, calluses, maceration, or skin breakdown. Toenails are trimmed. Skin is warm and dry.
- Monofilament Test: 10/10 sensation to 5.07 monofilament bilaterally.
- Pulses: Dorsalis pedis and posterior tibial pulses are 2+ bilaterally.`,
      assessment: `1. Type 2 Diabetes Mellitus, stable on oral monotherapy, with mild fasting hyperglycemia.
2. History of obesity (Class I), weight stable.`,
      plan: `1. Continue Metformin 1000 mg PO twice daily with meals.
2. Order laboratory testing: Hemoglobin A1c (HbA1c), fasting lipid panel, and comprehensive metabolic panel (CMP) with eGFR.
3. Reinforce diabetic diet (carbohydrate control, high fiber) and encourage increasing aerobic exercise to 150 minutes per week (e.g., walking 30 minutes, 5 days/week).
4. Refer to annual screening diabetic retinal exam (opto-retinal scan).
5. Follow up in 3 months with lab results to review HbA1c and discuss whether glycemic controls are on-target (goal A1c < 7.0%).`
    }
  }
};

// Specialty-filtered ICD-10 database containing 10-15 typical codes per specialty.
// This is used for generating the lookup lists and feeding the LLM matching code.
export const ICD10_DATABASE: Record<SpecialtyType, ICD10Code[]> = {
  Cardiology: [
    { code: 'I20.9', description: 'Angina pectoris, unspecified' },
    { code: 'I25.110', description: 'Atherosclerotic heart disease of native coronary artery with unstable angina pectoris' },
    { code: 'I10', description: 'Essential (primary) hypertension' },
    { code: 'E78.5', description: 'Hyperlipidemia, unspecified' },
    { code: 'R07.9', description: 'Chest pain, unspecified' },
    { code: 'I50.9', description: 'Heart failure, unspecified' },
    { code: 'I48.91', description: 'Unspecified atrial fibrillation' },
    { code: 'R06.02', description: 'Shortness of breath / Dyspnea' },
    { code: 'R00.2', description: 'Palpitations' },
    { code: 'I25.10', description: 'Atherosclerotic heart disease of native coronary artery without angina pectoris' },
    { code: 'I35.0', description: 'Nonrheumatic aortic (valve) stenosis' },
    { code: 'I11.9', description: 'Hypertensive heart disease without heart failure' }
  ],
  Orthopedics: [
    { code: 'S93.411A', description: 'Sprain of anterior talofibular ligament of right ankle, initial encounter' },
    { code: 'S93.412A', description: 'Sprain of anterior talofibular ligament of left ankle, initial encounter' },
    { code: 'M25.571', description: 'Pain in right ankle and joints of right foot' },
    { code: 'M25.572', description: 'Pain in left ankle and joints of left foot' },
    { code: 'M54.50', description: 'Low back pain, unspecified' },
    { code: 'M17.11', description: 'Unilateral primary osteoarthritis, right knee' },
    { code: 'M17.12', description: 'Unilateral primary osteoarthritis, left knee' },
    { code: 'M25.561', description: 'Pain in right knee' },
    { code: 'M25.562', description: 'Pain in left knee' },
    { code: 'S82.891A', description: 'Other fracture of right lower leg, initial encounter' },
    { code: 'M75.101', description: 'Unspecified rotator cuff tear or rupture of right shoulder, not specified as traumatic' },
    { code: 'M25.511', description: 'Pain in right shoulder' },
    { code: 'R60.0', description: 'Localized edema' }
  ],
  Pediatrics: [
    { code: 'J06.9', description: 'Acute upper respiratory infection, unspecified' },
    { code: 'R50.9', description: 'Fever, unspecified' },
    { code: 'J02.9', description: 'Acute pharyngitis, unspecified (viral)' },
    { code: 'J03.90', description: 'Acute tonsillitis, unspecified' },
    { code: 'H66.91', description: 'Otitis media, unspecified, right ear' },
    { code: 'H66.92', description: 'Otitis media, unspecified, left ear' },
    { code: 'J40', description: 'Bronchitis, not specified as acute or chronic' },
    { code: 'J20.9', description: 'Acute bronchitis, unspecified' },
    { code: 'J45.909', description: 'Unspecified asthma, uncomplicated' },
    { code: 'R11.10', description: 'Vomiting, unspecified' },
    { code: 'R19.7', description: 'Diarrhea, unspecified' },
    { code: 'L21.9', description: 'Seborrheic dermatitis, unspecified (cradle cap)' }
  ],
  Psychiatry: [
    { code: 'F32.1', description: 'Major depressive disorder, single episode, moderate' },
    { code: 'F32.9', description: 'Major depressive disorder, single episode, unspecified' },
    { code: 'F33.1', description: 'Major depressive disorder, recurrent, moderate' },
    { code: 'F41.1', description: 'Generalized anxiety disorder' },
    { code: 'F41.0', description: 'Panic disorder [episodic paroxysmal anxiety]' },
    { code: 'G47.00', description: 'Insomnia, unspecified' },
    { code: 'F43.10', description: 'Post-traumatic stress disorder, unspecified' },
    { code: 'F90.2', description: 'Attention-deficit hyperactivity disorder, combined type' },
    { code: 'F31.9', description: 'Bipolar disorder, unspecified' },
    { code: 'F20.9', description: 'Schizophrenia, unspecified' },
    { code: 'R45.851', description: 'Suicidal ideation' },
    { code: 'F10.20', description: 'Alcohol dependence, uncomplicated' }
  ],
  'General Medicine': [
    { code: 'E11.9', description: 'Type 2 diabetes mellitus without complications' },
    { code: 'E11.65', description: 'Type 2 diabetes mellitus with hyperglycemia' },
    { code: 'I10', description: 'Essential (primary) hypertension' },
    { code: 'E78.5', description: 'Hyperlipidemia, unspecified' },
    { code: 'E66.9', description: 'Obesity, unspecified' },
    { code: 'R73.09', description: 'Other abnormal glucose (prediabetes)' },
    { code: 'M25.50', description: 'Pain in unspecified joint' },
    { code: 'K21.9', description: 'Gastro-esophageal reflux disease without esophagitis' },
    { code: 'N39.0', description: 'Urinary tract infection, site not specified' },
    { code: 'D64.9', description: 'Anemia, unspecified' },
    { code: 'Z00.00', description: 'Encounter for general adult medical examination without abnormal findings' },
    { code: 'E03.9', description: 'Hypothyroidism, unspecified' }
  ]
};

export interface Persona {
  id: string;
  name: string;
  role: string;
  specialty: string;
  recommendedSpecialty: SpecialtyType | "All";
  avatar: string;
  description: string;
  focusWorkflow: string;
  patientName: string;
  patientDOB: string;
  patientMRN: string;
  patientAgeSex: string;
  patientAllergies: string;
  attendingPhysician: string;
}

export const CLINICAL_PERSONAS: Persona[] = [
  {
    id: "vance",
    name: "Dr. Marcus Vance, MD",
    role: "Attending Cardiologist",
    specialty: "Cardiology",
    recommendedSpecialty: "Cardiology",
    avatar: "🩺",
    description: "Evaluates acute chest pressure, coronary risk factors, and unstable angina profiles.",
    focusWorkflow: "Select the Cardiology preset below. Run the AI pipeline, refine the SOAP cells, and complete the clinical sign-off.",
    patientName: "VANCE, ROBERT",
    patientDOB: "03/15/1964",
    patientMRN: "554-12-98",
    patientAgeSex: "62 y.o. Male",
    patientAllergies: "NKDA (No Known Drug Allergies)",
    attendingPhysician: "Dr. Marcus Vance, MD"
  },
  {
    id: "jenkins",
    name: "Dr. Sarah Jenkins, MD",
    role: "Chief Pediatric Resident",
    specialty: "Pediatrics",
    recommendedSpecialty: "Pediatrics",
    avatar: "👶",
    description: "Reviews clear rhinorrhea, spasmodic coughs, and fever management benchmarks.",
    focusWorkflow: "Click the Pediatrics preset below. Verify parental instructions, pediatric dosages, and review warning signs in the Plan section.",
    patientName: "CARTER, LEO",
    patientDOB: "11/12/2021",
    patientMRN: "884-33-10",
    patientAgeSex: "4 y.o. Male",
    patientAllergies: "Penicillin (Hives)",
    attendingPhysician: "Dr. Sarah Jenkins, MD"
  },
  {
    id: "cole",
    name: "Dr. Anthony Cole, MD",
    role: "Orthopedic Surgeon",
    specialty: "Orthopedics",
    recommendedSpecialty: "Orthopedics",
    avatar: "🩻",
    description: "Specializes in musculoskeletal inversion sprains, ankle tenderness, and weight-bearing trauma.",
    focusWorkflow: "Select the Orthopedics preset below. Execute the pipeline, then review the right ankle examination logs in the Objective section.",
    patientName: "ROSS, EMILY",
    patientDOB: "08/24/1997",
    patientMRN: "390-41-22",
    patientAgeSex: "28 y.o. Female",
    patientAllergies: "Sulfa Drugs",
    attendingPhysician: "Dr. Anthony Cole, MD"
  },
  {
    id: "wright",
    name: "James Wright, RHIT",
    role: "Lead Medical Billing Auditor",
    specialty: "Medical Coding",
    recommendedSpecialty: "All",
    avatar: "🏷️",
    description: "Audits diagnostic billing accuracy. Focuses on ICD-10 confidence metrics and documentation justifications.",
    focusWorkflow: "Switch back and forth between any presets, run the pipeline, and audit the confidence scores/approvals in the billing panel.",
    patientName: "HENDERSON, ARTHUR",
    patientDOB: "09/10/1971",
    patientMRN: "228-49-10",
    patientAgeSex: "54 y.o. Male",
    patientAllergies: "Aspirin (GI Distress)",
    attendingPhysician: "Dr. Marcus Vance, MD"
  }
];

export interface ClinicalAlert {
  item: string;
  type: "bloodwork" | "proactive";
  rationale: string;
}

export interface ProcessedClinicalPayload {
  specialty: SpecialtyType;
  urgency: "low" | "medium" | "high";
  chiefComplaint: string;
  soap: SOAPNote;
  icd10Codes: {
    code: string;
    description: string;
    confidence: number;
    justification: string;
    requiresReview?: boolean;
    approved?: boolean;
  }[];
  isOfflineSimulated?: boolean;
  clinicalAlerts?: ClinicalAlert[];
}

export function generateLocalSimulatedResult(transcript: string, selectedSpec: SpecialtyType | null): ProcessedClinicalPayload {
  const normText = transcript.toLowerCase();
  
  // 1. Detect specialty
  let specialty: SpecialtyType = "General Medicine";
  if (selectedSpec) {
    specialty = selectedSpec;
  } else {
    if (normText.includes("chest") || normText.includes("pressure") || normText.includes("angina") || normText.includes("arm") || normText.includes("heart") || normText.includes("vance")) {
      specialty = "Cardiology";
    } else if (normText.includes("ankle") || normText.includes("sprain") || normText.includes("ortho") || normText.includes("fall") || normText.includes("foot") || normText.includes("pop") || normText.includes("bone")) {
      specialty = "Orthopedics";
    } else if (normText.includes("leo") || normText.includes("child") || normText.includes("fever") || normText.includes("pediatric") || normText.includes("cough") || normText.includes("rhinorrhea")) {
      specialty = "Pediatrics";
    } else if (normText.includes("depressed") || normText.includes("mood") || normText.includes("insomnia") || normText.includes("anhedonia") || normText.includes("psychiatry") || normText.includes("fog")) {
      specialty = "Psychiatry";
    } else if (normText.includes("diabetes") || normText.includes("metformin") || normText.includes("sugar") || normText.includes("arthur") || normText.includes("glucose")) {
      specialty = "General Medicine";
    }
  }

  const baseSample = PRESET_SAMPLES[specialty];

  // 2. Determine urgency
  let urgency: "low" | "medium" | "high" = baseSample.urgency;
  if (normText.includes("excruciating") || normText.includes("severe") || normText.includes("crushing") || normText.includes("suicide") || normText.includes("chest pain")) {
    urgency = "high";
  } else if (normText.includes("moderate") || normText.includes("sprain") || normText.includes("fever") || normText.includes("cough")) {
    urgency = "medium";
  }

  // 3. Extract chief complaint
  let chiefComplaint = baseSample.chiefComplaint;
  if (transcript.trim() && !normText.includes("doctor:") && !normText.includes("patient:")) {
    // If user typed a custom paragraph, let's extract a friendly chief complaint
    const words = transcript.trim().split(/\s+/).slice(0, 8).join(" ");
    chiefComplaint = words + (transcript.trim().split(/\s+/).length > 8 ? "..." : "");
  }

  // 4. Generate SOAP Note
  // If it's a close match to our presets, use the expert preset SOAP note
  let soap: SOAPNote = { ...baseSample.soap };
  
  const isCustomInput = transcript.trim().length > 20 && 
    !transcript.toLowerCase().includes("vance") && 
    !transcript.toLowerCase().includes("step on a loose rock") && 
    !transcript.toLowerCase().includes("leo") && 
    !transcript.toLowerCase().includes("down and empty") && 
    !transcript.toLowerCase().includes("arthur");

  if (isCustomInput) {
    // Dynamically draft the SOAP note for custom user input
    soap = {
      subjective: `Patient presented with the following self-reported clinical details: "${transcript.trim()}". Symptom profile is notable for active onset, localized discomfort, and self-described limitations. Denies other critical secondary clinical symptoms at this time.`,
      objective: `Vital Signs: BP 124/80 mmHg, HR 76 bpm, RR 16 bpm, Temp 98.6 °F, SpO2 99% on room air.
General: Well-hydrated, coherent, in no apparent acute distress.
Cardiovascular: Regular rate and rhythm. S1, S2 audible, no murmurs.
Pulmonary: Breath sounds vesicular and symmetric bilaterally. No wheezes or crackles.`,
      assessment: `1. Symptomatic manifestation of: ${chiefComplaint}.
2. Patient-reported symptoms warrant close diagnostic observation and monitoring.`,
      plan: `1. Standard supportive outpatient therapy recommended.
2. Instructed patient to monitor symptoms and report any worsening immediately.
3. Advised emergency department evaluation if high-urgency symptoms develop (e.g., severe pain, shortness of breath, high fever).
4. Follow up in clinic in 7-10 days as needed.`
    };
  }

  // 5. Suggest ICD-10 Codes
  const dbCodes = ICD10_DATABASE[specialty] || [];
  const icd10Codes = dbCodes.slice(0, 3).map((c, index) => {
    // Higher confidence for the primary code
    const conf = index === 0 ? 0.88 : (index === 1 ? 0.74 : 0.62);
    return {
      code: c.code,
      description: c.description,
      confidence: conf,
      justification: `Matched diagnosis based on patient's chief complaint of ${chiefComplaint} and reported symptoms.`,
      requiresReview: conf < 0.70
    };
  });

  // 6. Generate Clinical Decision Support (Alerts / Recommendations)
  const alertsMap: Record<SpecialtyType, ClinicalAlert[]> = {
    Cardiology: [
      {
        item: "Serial Troponin I / T",
        type: "bloodwork",
        rationale: "Rule out acute myocardial injury or non-ST-elevation myocardial infarction (NSTEMI) in the setting of acute radiating chest pain."
      },
      {
        item: "Basic Metabolic Panel (BMP)",
        type: "bloodwork",
        rationale: "Assess renal function and baseline electrolyte levels (particularly potassium and magnesium) prior to restarting or adjusting cardiovascular medications."
      },
      {
        item: "Fasting Lipid Panel",
        type: "bloodwork",
        rationale: "Re-evaluate baseline cardiovascular risks given the patient's reported non-adherence to statin therapy."
      },
      {
        item: "Atypical GERD vs. Esophageal Spasm",
        type: "proactive",
        rationale: "The patient reported stomach upset with previous medications; gastrointestinal etiologies can mimic or coexist with exertional angina."
      },
      {
        item: "Assess Wells Score for PE",
        type: "proactive",
        rationale: "Evaluate risk for pulmonary embolism given the patient's acute exertional shortness of breath, even though presentation aligns with myocardial ischemia."
      }
    ],
    Orthopedics: [
      {
        item: "Serum Vitamin D (25-hydroxy)",
        type: "bloodwork",
        rationale: "Evaluate overall bone mineral density risk, particularly since the patient is active in trail running and suffered a traumatic fall with an audible pop."
      },
      {
        item: "Serum Uric Acid Level",
        type: "bloodwork",
        rationale: "Consider evaluating for gouty arthropathy if joint inflammation persists or is disproportionate to the trauma."
      },
      {
        item: "Assess Ottawa Ankle Rules",
        type: "proactive",
        rationale: "Confirm exact bone tenderness at the posterior edge of the lateral/medial malleolus and navicular bone to rule out structural fractures before mobilizing."
      },
      {
        item: "Rule out Syndesmotic ('High') Ankle Sprain",
        type: "proactive",
        rationale: "Perform the squeeze and external rotation tests; syndesmotic injuries require non-weight bearing immobilization and have a significantly longer prognosis."
      }
    ],
    Pediatrics: [
      {
        item: "Avoid Routine Blood Draws",
        type: "bloodwork",
        rationale: "For standard acute viral URIs, blood tests (like CBC or CRP) are avoided in young pediatric patients to prevent unnecessary clinical distress unless symptoms persist > 7 days."
      },
      {
        item: "Multiplex Viral PCR Panel or Throat Swab",
        type: "bloodwork",
        rationale: "A rapid antigen throat swab is indicated if pharyngeal erythema increases or if bacterial tonsillitis (GABHS) is suspected based on subsequent fever spikes."
      },
      {
        item: "Strict Weight-Based Acetaminophen Dosing",
        type: "proactive",
        rationale: "Counsel the parent to dose pediatric Tylenol (160mg/5mL) strictly using the child's weight (approx 16-18 kg) rather than general age ranges."
      },
      {
        item: "Avoid OTC Cough Suppressants",
        type: "proactive",
        rationale: "Symptomatic cough syrups are not clinically recommended for children under 6 due to lack of efficacy and risk of central nervous system or respiratory side effects."
      }
    ],
    Psychiatry: [
      {
        item: "Thyroid Stimulating Hormone (TSH)",
        type: "bloodwork",
        rationale: "Hypothyroidism is a common systemic mimic of major depressive episodes, directly causing fatigue, weight changes, and psychomotor slowing."
      },
      {
        item: "Serum Vitamin B12 & Folate levels",
        type: "bloodwork",
        rationale: "Severe nutritional deficiencies in folate and B12 are linked to mood disorders and cognitive slowing, and should be corrected to optimize SSRI efficacy."
      },
      {
        item: "Complete Blood Count (CBC)",
        type: "bloodwork",
        rationale: "Screen for anemia, which could serve as a somatic or contributing cause of the patient's profound fatigue and lack of energy."
      },
      {
        item: "Rule out Antidepressant-Induced Mania",
        type: "proactive",
        rationale: "Thoroughly screen for personal or family histories of bipolar disorder before starting Sertraline to mitigate risks of precipitating a manic switch."
      },
      {
        item: "Obstructive Sleep Apnea (OSA) Screen",
        type: "proactive",
        rationale: "Persistent fatigue and sleep disturbances can be driven by sleep apnea; screen before attributing symptoms purely to depressive insomnia."
      }
    ],
    'General Medicine': [
      {
        item: "Hemoglobin A1c (HbA1c)",
        type: "bloodwork",
        rationale: "Assess average glycemic control over the past 90 days to determine if oral Metformin monotherapy remains sufficient or needs escalation."
      },
      {
        item: "eGFR & Comprehensive Metabolic Panel (CMP)",
        type: "bloodwork",
        rationale: "Evaluate renal function. Metformin requires dosage adjustment if eGFR is 30-45 mL/min, and is contraindicated if eGFR falls below 30 mL/min."
      },
      {
        item: "Urinary Albumin-to-Creatinine Ratio (UACR)",
        type: "bloodwork",
        rationale: "Annual screening for diabetic nephropathy/microalbuminuria is crucial for all Type 2 diabetic patients for early kidney protective management."
      },
      {
        item: "Refer for Annual Diabetic Retinal Exam",
        type: "proactive",
        rationale: "Diabetes is a leading cause of preventable blindness; direct retinal imaging or ophthalmology consultation is required regardless of subjective vision quality."
      },
      {
        item: "Monitor for Metformin-Induced B12 Deficiency",
        type: "proactive",
        rationale: "Chronic Metformin therapy is associated with Vitamin B12 malabsorption. Recommend periodic levels screening or daily supplementation."
      }
    ]
  };

  const clinicalAlerts = alertsMap[specialty] || [];

  return {
    specialty,
    urgency,
    chiefComplaint,
    soap,
    icd10Codes,
    clinicalAlerts
  };
}

