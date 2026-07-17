import { Play, RotateCcw, Mic, MicOff, FileAudio, Sparkles, Loader2, Volume2, VolumeX, AudioLines } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { PRESET_SAMPLES, SpecialtyType } from "../data/medicalData";

interface TranscriptInputProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  onClear: () => void;
  selectedSpecialty?: SpecialtyType | null;
}

const simulatedDialogue = [
  "Doctor: Hello, Mr. Henderson. What brings you in today?",
  "Patient: Hi, Doctor. I've been getting some really bad chest pressure starting last night.",
  "Doctor: I see. Can you describe the pressure? Is it sharp, dull, or heavy?",
  "Patient: It feels like a heavy weight sitting on my chest, very tight. And it kind of travels up to my left jaw.",
  "Doctor: Understood. Have you had any pain like this before, or any history of heart issues?",
  "Patient: No, not like this. I do have high blood pressure and high cholesterol, and I smoke about a pack of cigarettes a day.",
  "Doctor: Okay. Let's get your vital signs immediately. Your blood pressure is 142 over 88, and heart rate is elevated at 95. Your lungs sound clear on auscultation, but we need to run an immediate 12-lead EKG and serial troponins.",
  "Patient: Is it a heart attack, doctor?",
  "Doctor: We need to rule out an acute coronary syndrome, like acute angina or myocardial infarction. I'm starting you on 325 milligrams of aspirin right now, and we'll admit you to telemetry for monitoring."
];

export default function TranscriptInput({
  value,
  onChange,
  onSubmit,
  isLoading,
  onClear,
  selectedSpecialty,
}: TranscriptInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"text" | "audio">("text");
  
  // Simulation and Audio states
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationIndex, setSimulationIndex] = useState(0);
  const [simulatedFile, setSimulatedFile] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlayingSpeech, setIsPlayingSpeech] = useState(false);

  const recognitionRef = useRef<any>(null);
  const simulationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const speechIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  const charCount = value.length;

  // Dynamically resolve dialogue sequence from currently selected preset
  const getSimulatedDialogue = (): string[] => {
    if (selectedSpecialty) {
      const preset = PRESET_SAMPLES[selectedSpecialty];
      if (preset && preset.transcript) {
        return preset.transcript
          .split("\n")
          .map((l) => l.trim())
          .filter((l) => l.length > 0);
      }
    }
    return simulatedDialogue;
  };

  // Sound Engine: Speak standard clinical lines with customized Doctor/Patient vocal tones
  const speakLine = (text: string) => {
    if (!("speechSynthesis" in window)) {
      console.warn("Speech synthesis is not supported in this browser.");
      return;
    }

    // Cancel current speaking queues to avoid overlapping lines
    window.speechSynthesis.cancel();

    if (isMuted) return;

    const isDoctor = text.toLowerCase().startsWith("doctor:");
    const isPatient = text.toLowerCase().startsWith("patient:");
    const cleanText = text.replace(/^(doctor|patient|clinical scribe):\s*/i, "");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "en-US";

    // Set voice properties dynamically to differentiate speakers
    if (isDoctor) {
      utterance.pitch = 0.95; // Lower authoritative pitch
      utterance.rate = 1.05;  // Standard steady rate
    } else if (isPatient) {
      utterance.pitch = 1.25; // Slightly higher narrative pitch
      utterance.rate = 0.92;  // Slower pacing
    } else {
      utterance.pitch = 1.0;
      utterance.rate = 1.0;
    }

    // Attempt to allocate distinct standard system voices (Doctor vs Patient)
    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      if (isDoctor) {
        const maleVoice = voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.toLowerCase().includes("male") ||
              v.name.toLowerCase().includes("david") ||
              v.name.toLowerCase().includes("google us english"))
        );
        if (maleVoice) utterance.voice = maleVoice;
      } else if (isPatient) {
        const femaleVoice = voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.toLowerCase().includes("female") ||
              v.name.toLowerCase().includes("zira") ||
              v.name.toLowerCase().includes("google uk english female"))
        );
        if (femaleVoice) utterance.voice = femaleVoice;
      }
    }

    window.speechSynthesis.speak(utterance);
  };

  // Full clinical note reader loop
  const startFullSpeech = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setIsPlayingSpeech(true);

    const lines = value
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) {
      setIsPlayingSpeech(false);
      return;
    }

    let index = 0;

    const speakNext = () => {
      if (index < lines.length) {
        const currentLine = lines[index];
        speakLine(currentLine);
        index++;

        // Calculate dynamic reading duration based on word count
        const textLen = currentLine.replace(/^(doctor|patient):\s*/i, "").split(/\s+/).length;
        const delay = Math.max(3200, textLen * 330);

        speechIntervalRef.current = setTimeout(speakNext, delay);
      } else {
        setIsPlayingSpeech(false);
      }
    };

    speakNext();
  };

  const stopFullSpeech = () => {
    if (speechIntervalRef.current) clearTimeout(speechIntervalRef.current);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsPlayingSpeech(false);
  };

  // Cleanup timers and speech on unmount
  useEffect(() => {
    return () => {
      if (simulationTimerRef.current) clearInterval(simulationTimerRef.current);
      if (speechIntervalRef.current) clearTimeout(speechIntervalRef.current);
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  // Web Speech API initialization
  const startRecording = () => {
    setRecordingError(null);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setRecordingError("Web Speech API is not fully supported in this browser. Please try Chrome/Safari or use our automated scribe simulator below!");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + " ";
          }
        }
        if (finalTranscript) {
          const cleanText = finalTranscript.trim();
          onChange(value ? `${value}\n\nClinical Scribe: ${cleanText}` : `Clinical Scribe: ${cleanText}`);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event);
        if (event.error === "not-allowed") {
          setRecordingError("Microphone permission denied. Open this application in a new tab or check browser settings.");
        } else {
          setRecordingError(`Voice input error: ${event.error}. Use the scribe simulator for a seamless demo!`);
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      setRecordingError("Could not start microphone feed. The preview container might restrict iframe mic permissions. Use the scribe simulator instead!");
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  // Automated Scribe Simulation with TTS Speech Feed
  const startScribeSimulation = () => {
    onClear();
    setIsSimulating(true);
    setSimulationIndex(0);
    
    const dialogueLines = getSimulatedDialogue();
    let currentIndex = 0;
    let accumulatedText = "";

    if (simulationTimerRef.current) clearInterval(simulationTimerRef.current);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();

    // Trigger the initial line immediately
    if (dialogueLines.length > 0) {
      const firstLine = dialogueLines[0];
      accumulatedText = firstLine;
      onChange(accumulatedText);
      setSimulationIndex(1);
      speakLine(firstLine);
      currentIndex = 1;
    }

    simulationTimerRef.current = setInterval(() => {
      if (currentIndex < dialogueLines.length) {
        const nextLine = dialogueLines[currentIndex];
        accumulatedText = `${accumulatedText}\n${nextLine}`;
        onChange(accumulatedText);
        setSimulationIndex(currentIndex + 1);
        speakLine(nextLine);
        currentIndex++;
      } else {
        if (simulationTimerRef.current) clearInterval(simulationTimerRef.current);
        setIsSimulating(false);
      }
    }, 4500); // 4.5s gives beautiful realistic spoken time gaps
  };

  const stopScribeSimulation = () => {
    if (simulationTimerRef.current) {
      clearInterval(simulationTimerRef.current);
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSimulating(false);
  };

  // Mock audio file upload processing
  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSimulatedFile(file.name);
    setIsUploading(true);
    
    setTimeout(() => {
      setIsUploading(false);
      onChange(getSimulatedDialogue().join("\n"));
    }, 2500);
  };

  return (
    <div className="rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-sm" id="transcript-input-panel">
      {/* Header with Mode Tabs */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Clinical Consultation & Scribe Input
          </h3>
          <p className="text-xs text-slate-500">
            Pasted text transcripts, real-time voice dictation, or automatic audio processing.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold" id="mode-selector-tabs">
          <button
            onClick={() => { setActiveTab("text"); stopRecording(); stopScribeSimulation(); stopFullSpeech(); }}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === "text"
                ? "bg-white text-blue-600 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Manual / Presets
          </button>
          <button
            onClick={() => { setActiveTab("audio"); stopFullSpeech(); }}
            className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
              activeTab === "audio"
                ? "bg-white text-blue-600 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            Auto Audio Scribe
          </button>
        </div>
      </div>

      {activeTab === "text" ? (
        <div className="relative">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste full transcript of clinical encounter here... e.g.
Doctor: How are you today?
Patient: I've been feeling a bit of pain..."
            disabled={isLoading}
            rows={11}
            className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-600 placeholder-slate-400 outline-none transition-all duration-200 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500/20 disabled:bg-slate-50 disabled:text-slate-400"
            id="clinical-transcript-textarea"
          />
          {value && !isLoading && (
            <div className="absolute right-3 bottom-3 flex gap-2">
              {!isPlayingSpeech ? (
                <button
                  onClick={startFullSpeech}
                  className="flex items-center space-x-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-xs transition-all hover:bg-emerald-100 cursor-pointer"
                  title="Hear dialogue read aloud"
                  id="hear-dialogue-btn"
                >
                  <Volume2 className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
                  <span>Hear Conversation</span>
                </button>
              ) : (
                <button
                  onClick={stopFullSpeech}
                  className="flex items-center space-x-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 shadow-xs transition-all hover:bg-amber-100 cursor-pointer"
                  title="Stop dialogue voiceover"
                  id="stop-hear-dialogue-btn"
                >
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600" />
                  <span>Stop Sound</span>
                </button>
              )}
              <button
                onClick={onClear}
                className="flex items-center space-x-1.5 rounded-xl border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 cursor-pointer"
                title="Clear transcript"
                id="clear-transcript-btn"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Real-time Voice & Audio Dictation Mode Workspace */
        <div className="grid gap-4 lg:grid-cols-12 border-2 border-dashed border-slate-200 rounded-xl p-5 bg-slate-50/50">
          
          {/* Controls Panel (Left side) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-blue-500" />
                Automatic Voice-to-Text Pipeline
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Generate real-time text from live dialogue or process audio uploads automatically. Voice models will index and map audio waveforms into structured transcripts.
              </p>

              {recordingError && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-800 text-[10px] rounded-lg font-medium leading-relaxed">
                  ⚠️ {recordingError}
                </div>
              )}
            </div>

            {/* Microphones controls */}
            <div className="space-y-2.5 pt-2">
              <div className="flex gap-2">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    disabled={isSimulating || isUploading}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white font-bold text-xs py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    <Mic className="h-4 w-4" />
                    Start Mic
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="flex-1 flex items-center justify-center gap-2 bg-rose-600 text-white font-bold text-xs py-3 rounded-xl hover:bg-rose-700 transition-colors shadow-sm cursor-pointer animate-pulse"
                  >
                    <MicOff className="h-4 w-4" />
                    Stop Mic
                  </button>
                )}

                {!isSimulating ? (
                  <button
                    onClick={startScribeSimulation}
                    disabled={isRecording || isUploading}
                    className="flex-1 flex items-center justify-center gap-2 bg-slate-800 text-white font-bold text-xs py-3 rounded-xl hover:bg-slate-950 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4 text-blue-400 animate-pulse" />
                    Play Dialogue
                  </button>
                ) : (
                  <button
                    onClick={stopScribeSimulation}
                    className="flex-1 flex items-center justify-center gap-2 bg-slate-600 text-white font-bold text-xs py-3 rounded-xl hover:bg-slate-700 transition-colors shadow-sm cursor-pointer"
                  >
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    Stop Sound
                  </button>
                )}
              </div>

              {/* Sound Voiceover Setting Indicator */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  {isMuted ? (
                    <VolumeX className="h-4 w-4 text-slate-400" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[#0F4C81] animate-pulse" />
                  )}
                  <div>
                    <p className="font-bold text-slate-700">Clinical Dialogue Audio</p>
                    <p className="text-[10px] text-slate-500 leading-tight">
                      {isMuted ? "Sound output is muted." : "TTS Voice Synth: ACTIVE"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextMute = !isMuted;
                    setIsMuted(nextMute);
                    if (nextMute && "speechSynthesis" in window) {
                      window.speechSynthesis.cancel();
                    }
                  }}
                  className={`text-[10px] font-extrabold px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                    isMuted 
                      ? "bg-slate-100 text-slate-600 border-slate-300" 
                      : "bg-[#0F4C81]/10 text-[#0F4C81] border-[#0F4C81]/20 hover:bg-[#0F4C81]/20"
                  }`}
                >
                  {isMuted ? "🔇 UNMUTE" : "🔊 MUTE"}
                </button>
              </div>

              {/* Waveform Visualization during Recording/Simulation */}
              {(isRecording || isSimulating) && (
                <div className="bg-slate-900 rounded-xl p-3 flex flex-col items-center justify-center space-y-1.5 shadow-inner">
                  <div className="flex items-end justify-center space-x-1 h-8 w-full">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((bar) => {
                      const randomHeight = isRecording 
                        ? Math.floor(Math.random() * 24) + 6 
                        : Math.floor(Math.sin((bar + simulationIndex) * 0.8) * 12) + 14;
                      return (
                        <div
                          key={bar}
                          className="w-1 bg-blue-500 rounded-full transition-all duration-150"
                          style={{ height: `${randomHeight}px` }}
                        />
                      );
                    })}
                  </div>
                  <span className="text-[9px] font-mono font-bold text-blue-400 tracking-wider uppercase flex items-center gap-1">
                    <AudioLines className="h-3 w-3 animate-pulse" />
                    {isRecording ? "Listening to mic..." : `Streaming Audio: Line ${simulationIndex}`}
                  </span>
                </div>
              )}

              {/* Audio File Drag-n-Drop / Upload */}
              <div className="pt-2 border-t border-slate-200">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Or Upload Consultation Audio (.mp3, .wav, .m4a)
                </label>
                <div className="relative border-2 border-dashed border-slate-300 rounded-xl p-3 text-center bg-white hover:bg-slate-50 transition-colors">
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isRecording || isSimulating || isUploading}
                  />
                  <div className="flex items-center justify-center gap-2 text-xs">
                    <FileAudio className="h-4 w-4 text-slate-400" />
                    <span className="font-semibold text-slate-600">
                      {isUploading ? "Extracting speech..." : simulatedFile ? simulatedFile : "Choose or drag audio file"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Real-time Transcription Stream Output (Right side) */}
          <div className="lg:col-span-7 flex flex-col h-full">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Automated Transcript Scribe Output
              </span>
              <span className="text-[9px] font-mono text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded">
                Live Speech Parser v1.0
              </span>
            </div>
            <div className="flex-1 bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-[11px] leading-relaxed overflow-y-auto h-[220px] shadow-inner relative">
              {value ? (
                <pre className="whitespace-pre-wrap">{value}</pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center text-[10px] italic space-y-1">
                  <Volume2 className="h-5 w-5 opacity-40 text-slate-400" />
                  <p>No audio feed active.</p>
                  <p>Click "Start Mic", "Play Dialogue", or upload an audio file to transcribe automatically!</p>
                </div>
              )}

              {/* Processing typing indicator */}
              {isSimulating && (
                <div className="absolute bottom-2 right-3 bg-blue-600 text-white text-[9px] font-bold px-2.5 py-1 rounded-full animate-bounce">
                  Scribe transcribing...
                </div>
              )}
              {isUploading && (
                <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center space-y-2">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                  <span className="text-xs text-blue-400 font-bold">DeepSpeech extraction in progress...</span>
                </div>
              )}
            </div>

            {value && (
              <div className="mt-2 flex justify-between items-center">
                <div className="flex items-center gap-3 text-slate-500 text-[10px] font-mono italic">
                  <span>{wordCount} words</span>
                  <span>•</span>
                  <span>{charCount} chars</span>
                </div>
                <button
                  onClick={onClear}
                  className="flex items-center space-x-1 px-2.5 py-1 text-[10px] font-bold text-slate-500 border border-slate-300 bg-white rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset Output</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Footer Trigger */}
      <div className="mt-4 flex justify-between items-center">
        <p className="text-[10px] text-slate-400 italic">
          {activeTab === "text" 
            ? "💡 Tip: Switch to 'Auto Audio Scribe' above to play the full dialogue out loud line-by-line!"
            : "✅ Audio scribe automatically populates the dialogue text. Run the pipeline below to structure."
          }
        </p>
        <button
          onClick={onSubmit}
          disabled={isLoading || !value.trim()}
          className="flex items-center space-x-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none cursor-pointer"
          id="process-transcript-btn"
        >
          <Play className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? "Running Pipeline..." : "Structure with ClinicalNotes AI"}</span>
        </button>
      </div>
    </div>
  );
}


