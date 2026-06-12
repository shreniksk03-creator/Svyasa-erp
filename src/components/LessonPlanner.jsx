import React, { useState, useEffect } from 'react';
import { UploadCloud, FileText, Sparkles, CheckCircle2, ChevronRight, RefreshCw, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LessonPlanner() {
  const [file, setFile] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [isGenerated, setIsGenerated] = useState(false);

  const loadingMessages = [
    "Analyzing document hierarchy...",
    "Extracting academic learning outcomes...",
    "Structuring modular segments...",
    "Mapping topics to difficulty metrics...",
    "Generating premium badges...",
    "Polishing lesson planner grid..."
  ];

  useEffect(() => {
    let interval;
    if (isGenerating) {
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev >= loadingMessages.length - 1) {
            clearInterval(interval);
            setTimeout(() => {
              setIsGenerating(false);
              setIsGenerated(true);
              toast.success("✅ Lesson Plan auto-generated successfully!");
            }, 800);
            return prev;
          }
          return prev + 1;
        });
      }, 900);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      triggerGeneration(selectedFile);
    }
  };

  const triggerGeneration = (selectedFile) => {
    setFile(selectedFile);
    setIsGenerating(true);
    setLoadingStep(0);
    setIsGenerated(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      triggerGeneration(droppedFile);
    }
  };

  const handleReset = () => {
    setFile(null);
    setIsGenerated(false);
    setIsGenerating(false);
    setLoadingStep(0);
  };

  const sampleModules = [
    {
      id: 1,
      name: "Module 1: Foundations of Intelligent Systems & LLMs",
      topics: "Introduction to Generative Systems, Neural Network fundamentals, transformer architectures, tokenization methods, and core attention mechanisms.",
      difficulty: "Foundational",
      badgeColor: "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200 border-slate-350 dark:border-slate-850"
    },
    {
      id: 2,
      name: "Module 2: Prompt Engineering & Vector Databases",
      topics: "Semantic search concepts, embeddings generation, vector databases (Pinecone, ChromaDB), indexing, metadata filtering, and retrieval strategies.",
      difficulty: "Core",
      badgeColor: "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border-blue-200 dark:border-blue-900/50"
    },
    {
      id: 3,
      name: "Module 3: Retrieval-Augmented Generation (RAG) Architectures",
      topics: "Connecting external documents to LLMs, chunking algorithms, hybrid search mechanics, prompt routing, and addressing hallucination benchmarks.",
      difficulty: "Core",
      badgeColor: "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border-blue-200 dark:border-blue-900/50"
    },
    {
      id: 4,
      name: "Module 4: Multi-Agent Choreography & Tool Tooling",
      topics: "LangChain, AutoGen frameworks, sequential and hierarchical agent loops, state machines, function calling schemas, and sandbox code execution.",
      difficulty: "Advanced",
      badgeColor: "bg-slate-900 text-slate-100 dark:bg-slate-100 dark:text-slate-900 border-transparent"
    },
    {
      id: 5,
      name: "Module 5: LLMOps: Monitoring, Evaluation & Scaling",
      topics: "Performance logging, automated evaluations (Ragas framework), safety filters, rate-limiting handlers, cost analysis, and production container scaling.",
      difficulty: "Advanced",
      badgeColor: "bg-slate-900 text-slate-100 dark:bg-slate-100 dark:text-slate-900 border-transparent"
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto pt-24 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full relative">
      <div className="mb-lg">
        <h2 className="font-headline-md text-headline-md font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="text-blue-600 dark:text-blue-400" size={32} />
          AI Lesson Plan Generator
        </h2>
        <p className="font-body-sm text-body-sm text-slate-600 dark:text-gray-400 mt-1">
          Instantly transform complex syllabus documents into fully structured weekly curriculum maps using advanced academic synthesis engines.
        </p>
      </div>

      {!file && !isGenerating && (
        <div 
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className="max-w-2xl mx-auto mt-8 bg-white dark:bg-gray-800 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 transition-all rounded-2xl p-12 text-center shadow-md flex flex-col items-center justify-center gap-4 cursor-pointer group"
          onClick={() => document.getElementById('syllabus-upload').click()}
        >
          <input 
            type="file" 
            id="syllabus-upload" 
            accept=".pdf,.docx,.doc,.txt" 
            className="hidden" 
            onChange={handleFileChange}
          />
          <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-900/40 text-slate-500 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 flex items-center justify-center shadow-inner transition-colors">
            <UploadCloud size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              Upload Syllabus Document
            </h3>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1 max-w-sm">
              Drag and drop your syllabus file here, or click to browse. Supports PDF, DOCX, and TXT files up to 25MB.
            </p>
          </div>
          <div className="text-xs text-slate-400 dark:text-gray-500 mt-2 font-mono">
            Powered by S-VYASA Cognitive AI Engine
          </div>
        </div>
      )}

      {isGenerating && (
        <div className="max-w-xl mx-auto mt-8 bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl p-8 shadow-lg flex flex-col items-center justify-center gap-6 animate-fade-in">
          <div className="relative flex items-center justify-center">
            <div className="w-16 h-16 rounded-full border-4 border-blue-100 dark:border-slate-700 border-t-blue-600 dark:border-t-blue-400 animate-spin"></div>
            <Sparkles className="absolute text-blue-600 dark:text-blue-400 animate-pulse" size={20} />
          </div>
          
          <div className="text-center w-full">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Analyzing & Synthesizing Syllabus</h3>
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 h-6 animate-pulse">
              {loadingMessages[loadingStep]}
            </p>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden shadow-inner">
            <div 
              className="bg-blue-600 dark:bg-blue-400 h-full transition-all duration-300 rounded-full"
              style={{ width: `${((loadingStep + 1) / loadingMessages.length) * 100}%` }}
            ></div>
          </div>

          <div className="flex flex-col gap-2 w-full text-xs text-slate-500 dark:text-gray-400 font-medium">
            {loadingMessages.map((msg, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                  idx < loadingStep ? 'bg-emerald-500 text-white' : 
                  idx === loadingStep ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 animate-pulse' : 
                  'bg-slate-100 text-slate-400 dark:bg-slate-900'
                }`}>
                  {idx < loadingStep ? <CheckCircle2 size={12} /> : idx + 1}
                </div>
                <span className={idx === loadingStep ? 'text-slate-900 dark:text-white font-bold' : 'opacity-70'}>{msg}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {isGenerated && (
        <div className="space-y-6 mt-6 animate-fade-in-up">
          {/* Header Action Card */}
          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner">
                <FileText size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">{file?.name || "syllabus_document.pdf"}</h3>
                <p className="text-xs text-slate-500 dark:text-gray-400 font-semibold mt-0.5">Size: {(file?.size / (1024 * 1024)).toFixed(2)} MB • Generated Today</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button 
                onClick={handleReset}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-650 text-slate-700 dark:text-slate-200 py-2 px-4 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors focus:outline-none"
              >
                <RefreshCw size={16} />
                Upload New
              </button>
              <button 
                onClick={() => toast.success("Plan exported as administrative PDF")}
                className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-colors focus:outline-none shadow-sm"
              >
                <Download size={16} />
                Export Plan
              </button>
            </div>
          </div>

          {/* Module Output List */}
          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl shadow-sm overflow-hidden">
            <div className="grid grid-cols-[1fr_2fr_130px] items-center px-6 py-4 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-transparent">
              <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold">Module / Unit</div>
              <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold">Topics Covered</div>
              <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest text-center font-bold">Difficulty</div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {sampleModules.map((mod) => (
                <div key={mod.id} className="grid grid-cols-[1fr_2fr_130px] items-start px-6 py-5 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors gap-4">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white leading-tight">{mod.name}</h4>
                    <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold inline-block mt-2">Week {mod.id * 2 - 1} - Week {mod.id * 2}</span>
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                    {mod.topics}
                  </div>
                  <div className="flex justify-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border tracking-wide shadow-sm ${mod.badgeColor}`}>
                      {mod.difficulty}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
