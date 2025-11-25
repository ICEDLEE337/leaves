import React, { useState, useEffect, useMemo } from 'react';
import {
  TreeDeciduous,
  Leaf,
  CheckCircle,
  Lock,
  ChevronRight,
  ChevronLeft,
  Award,
  RefreshCw,
  BookOpen,
  Menu,
  X
} from 'lucide-react';

/**
 * --- UTILITIES & TYPES ---
 */

type LeafType = 'needle' | 'broad' | 'simple' | 'compound' | 'alternate' | 'opposite' | 'entire' | 'serrated' | 'lobed' | 'pinnate' | 'palmate';

interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface LessonModule {
  id: string;
  title: string;
  content: React.ReactNode;
  quiz?: Question[];
}

interface UserProgress {
  completedModules: string[];
  currentModuleId: string;
  quizScores: Record<string, number>; // moduleId -> score (0-100)
}

const STORAGE_KEY = 'leaf-id-lesson-v1';

/**
 * --- SVG DIAGRAM COMPONENTS ---
 * Custom inline SVGs to ensure visual availability without external dependencies.
 */

const DiagramNeedleVsBroad = () => (
  <div className="flex justify-around items-center bg-white p-6 rounded-lg shadow-sm border border-slate-200 my-4">
    <div className="text-center">
      <svg width="100" height="120" viewBox="0 0 100 120" className="mx-auto mb-2">
        <path d="M50 10 L20 80 L80 80 Z" fill="#166534" />
        <path d="M50 10 L30 60 L70 60 Z" fill="#15803d" />
        <path d="M50 80 L50 110" stroke="#78350f" strokeWidth="4" />
        <line x1="50" y1="20" x2="10" y2="50" stroke="#166534" strokeWidth="2" />
        <line x1="50" y1="30" x2="90" y2="50" stroke="#166534" strokeWidth="2" />
        <line x1="50" y1="40" x2="15" y2="70" stroke="#166534" strokeWidth="2" />
      </svg>
      <p className="font-semibold text-sm text-slate-700">Conifer (Needles)</p>
    </div>
    <div className="w-px h-24 bg-slate-200"></div>
    <div className="text-center">
      <svg width="100" height="120" viewBox="0 0 100 120" className="mx-auto mb-2">
        <path d="M50 110 L50 80 Q20 70 10 40 Q20 10 50 5 Q80 10 90 40 Q80 70 50 80" fill="#4ade80" stroke="#166534" strokeWidth="2" />
        <path d="M50 80 L50 10" stroke="#166534" strokeWidth="1" />
        <path d="M50 60 L20 40" stroke="#166534" strokeWidth="1" />
        <path d="M50 50 L80 30" stroke="#166534" strokeWidth="1" />
      </svg>
      <p className="font-semibold text-sm text-slate-700">Deciduous (Broad Leaf)</p>
    </div>
  </div>
);

const DiagramSimpleVsCompound = () => (
  <div className="flex flex-col md:flex-row justify-around items-center bg-white p-6 rounded-lg shadow-sm border border-slate-200 my-4 gap-4">
    <div className="text-center relative">
      <div className="absolute top-2 left-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded border border-yellow-200">Look for the bud!</div>
      <svg width="140" height="160" viewBox="0 0 140 160" className="mx-auto">
        {/* Woody Stem */}
        <path d="M10 160 L10 0" stroke="#78350f" strokeWidth="8" />
        {/* Petiole */}
        <path d="M14 100 L60 80" stroke="#84cc16" strokeWidth="3" />
        {/* Axillary Bud */}
        <circle cx="14" cy="95" r="4" fill="#ef4444" />
        {/* Leaf Blade */}
        <path d="M60 80 Q40 40 80 20 Q120 40 100 80 Q80 100 60 80" fill="#4ade80" stroke="#166534" strokeWidth="2" />
        {/* Labels */}
        <text x="25" y="95" fontSize="10" fill="#ef4444">Bud</text>
      </svg>
      <p className="font-semibold text-sm text-slate-700 mt-2">Simple Leaf</p>
      <p className="text-xs text-slate-500">One blade after the bud.</p>
    </div>
    <div className="text-center relative">
       <svg width="140" height="160" viewBox="0 0 140 160" className="mx-auto">
        {/* Woody Stem */}
        <path d="M10 160 L10 0" stroke="#78350f" strokeWidth="8" />
        {/* Main Petiole/Rachis */}
        <path d="M14 100 L120 40" stroke="#84cc16" strokeWidth="3" />
        {/* Axillary Bud */}
        <circle cx="14" cy="95" r="4" fill="#ef4444" />

        {/* Leaflets */}
        <ellipse cx="40" cy="85" rx="10" ry="20" transform="rotate(-30 40 85)" fill="#4ade80" stroke="#166534" />
        <ellipse cx="65" cy="70" rx="10" ry="20" transform="rotate(-30 65 70)" fill="#4ade80" stroke="#166534" />
        <ellipse cx="90" cy="55" rx="10" ry="20" transform="rotate(-30 90 55)" fill="#4ade80" stroke="#166534" />
        <ellipse cx="50" cy="98" rx="10" ry="20" transform="rotate(-30 50 98)" fill="#4ade80" stroke="#166534" />
        <ellipse cx="75" cy="83" rx="10" ry="20" transform="rotate(-30 75 83)" fill="#4ade80" stroke="#166534" />
      </svg>
      <p className="font-semibold text-sm text-slate-700 mt-2">Compound Leaf</p>
      <p className="text-xs text-slate-500">Multiple leaflets after the bud.</p>
    </div>
  </div>
);

const DiagramArrangement = () => (
  <div className="flex justify-around items-center bg-white p-6 rounded-lg shadow-sm border border-slate-200 my-4">
    <div className="text-center">
      <svg width="100" height="200" viewBox="0 0 100 200" className="mx-auto">
        <path d="M50 200 L50 0" stroke="#78350f" strokeWidth="6" />
        {/* Alternate Leaves */}
        <path d="M50 160 L90 140" stroke="#84cc16" strokeWidth="2" />
        <circle cx="90" cy="140" r="15" fill="#4ade80" opacity="0.8" />

        <path d="M50 120 L10 100" stroke="#84cc16" strokeWidth="2" />
        <circle cx="10" cy="100" r="15" fill="#4ade80" opacity="0.8" />

        <path d="M50 80 L90 60" stroke="#84cc16" strokeWidth="2" />
        <circle cx="90" cy="60" r="15" fill="#4ade80" opacity="0.8" />

        <path d="M50 40 L10 20" stroke="#84cc16" strokeWidth="2" />
        <circle cx="10" cy="20" r="15" fill="#4ade80" opacity="0.8" />
      </svg>
      <p className="font-semibold text-sm text-slate-700">Alternate</p>
      <p className="text-xs text-slate-500">Zig-zag pattern</p>
    </div>
    <div className="text-center">
      <svg width="100" height="200" viewBox="0 0 100 200" className="mx-auto">
        <path d="M50 200 L50 0" stroke="#78350f" strokeWidth="6" />
        {/* Opposite Leaves */}
        <path d="M50 160 L90 140" stroke="#84cc16" strokeWidth="2" />
        <circle cx="90" cy="140" r="15" fill="#4ade80" opacity="0.8" />
        <path d="M50 160 L10 140" stroke="#84cc16" strokeWidth="2" />
        <circle cx="10" cy="140" r="15" fill="#4ade80" opacity="0.8" />

        <path d="M50 80 L90 60" stroke="#84cc16" strokeWidth="2" />
        <circle cx="90" cy="60" r="15" fill="#4ade80" opacity="0.8" />
        <path d="M50 80 L10 60" stroke="#84cc16" strokeWidth="2" />
        <circle cx="10" cy="60" r="15" fill="#4ade80" opacity="0.8" />
      </svg>
      <p className="font-semibold text-sm text-slate-700">Opposite</p>
      <p className="text-xs text-slate-500">Pairs (MAD Buck)</p>
    </div>
  </div>
);

const DiagramMargins = () => (
  <div className="grid grid-cols-3 gap-2 bg-white p-4 rounded-lg shadow-sm border border-slate-200 my-4">
    <div className="text-center">
      <svg width="80" height="100" viewBox="0 0 80 100" className="mx-auto">
        <path d="M40 90 Q10 50 40 10 Q70 50 40 90" fill="#4ade80" stroke="#166534" strokeWidth="2" />
      </svg>
      <p className="font-semibold text-xs mt-2">Entire</p>
      <p className="text-[10px] text-slate-500">Smooth</p>
    </div>
    <div className="text-center">
      <svg width="80" height="100" viewBox="0 0 80 100" className="mx-auto">
        {/* Serrated path roughly */}
        <path d="M40 90 L35 80 L30 85 L25 70 L20 75 L15 50 L40 10 L65 50 L60 75 L55 70 L50 85 L45 80 L40 90" fill="#4ade80" stroke="#166534" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <p className="font-semibold text-xs mt-2">Serrated</p>
      <p className="text-[10px] text-slate-500">Toothed</p>
    </div>
    <div className="text-center">
      <svg width="80" height="100" viewBox="0 0 80 100" className="mx-auto">
        {/* Lobed path */}
        <path d="M40 90 Q30 70 40 60 Q20 60 10 40 Q25 40 30 30 Q35 10 40 5 Q45 10 50 30 Q55 40 70 40 Q60 60 40 60 Q50 70 40 90" fill="#4ade80" stroke="#166534" strokeWidth="2" />
      </svg>
      <p className="font-semibold text-xs mt-2">Lobed</p>
      <p className="text-[10px] text-slate-500">Projections</p>
    </div>
  </div>
);

const DiagramVenation = () => (
  <div className="flex justify-around items-center bg-white p-6 rounded-lg shadow-sm border border-slate-200 my-4">
    <div className="text-center">
      <svg width="100" height="120" viewBox="0 0 100 120" className="mx-auto">
        <path d="M50 110 Q10 80 10 40 Q50 0 90 40 Q90 80 50 110" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
        <path d="M50 110 L50 10" stroke="#0369a1" strokeWidth="2" />
        <path d="M50 90 L20 70" stroke="#0369a1" strokeWidth="1" />
        <path d="M50 70 L20 50" stroke="#0369a1" strokeWidth="1" />
        <path d="M50 50 L20 30" stroke="#0369a1" strokeWidth="1" />
        <path d="M50 90 L80 70" stroke="#0369a1" strokeWidth="1" />
        <path d="M50 70 L80 50" stroke="#0369a1" strokeWidth="1" />
        <path d="M50 50 L80 30" stroke="#0369a1" strokeWidth="1" />
      </svg>
      <p className="font-semibold text-sm text-slate-700">Pinnate</p>
      <p className="text-xs text-slate-500">Like a feather</p>
    </div>
    <div className="text-center">
      <svg width="100" height="120" viewBox="0 0 100 120" className="mx-auto">
        <path d="M50 110 L20 40 L40 20 L60 20 L80 40 Z" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
        <path d="M50 110 L50 30" stroke="#0369a1" strokeWidth="2" />
        <path d="M50 110 L25 45" stroke="#0369a1" strokeWidth="2" />
        <path d="M50 110 L75 45" stroke="#0369a1" strokeWidth="2" />
        <path d="M50 110 L35 30" stroke="#0369a1" strokeWidth="2" />
        <path d="M50 110 L65 30" stroke="#0369a1" strokeWidth="2" />
      </svg>
      <p className="font-semibold text-sm text-slate-700">Palmate</p>
      <p className="text-xs text-slate-500">Like a hand</p>
    </div>
  </div>
);

/**
 * --- LESSON CONTENT ---
 */

const LESSONS: LessonModule[] = [
  {
    id: 'intro',
    title: '1. The First Divide',
    content: (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-green-900">Needles vs. Broad Leaves</h2>
        <p className="text-lg text-slate-700">
          Walk outside, and you are surrounded by different species. The first step in identification is distinguishing between the two major groups of trees.
        </p>
        <DiagramNeedleVsBroad />
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-green-50 rounded border border-green-200">
            <h3 className="font-bold text-green-800 mb-2">Conifers (Gymnosperms)</h3>
            <ul className="list-disc pl-5 space-y-1 text-slate-700">
              <li>Needles or scale-like leaves</li>
              <li>Usually evergreen (keep leaves year-round)</li>
              <li>Bear cones</li>
              <li><i>Examples: Pine, Spruce, Cedar</i></li>
            </ul>
          </div>
          <div className="p-4 bg-green-50 rounded border border-green-200">
            <h3 className="font-bold text-green-800 mb-2">Broad-leaf (Angiosperms)</h3>
            <ul className="list-disc pl-5 space-y-1 text-slate-700">
              <li>Flat, wide leaves</li>
              <li>Usually deciduous (drop leaves in autumn)</li>
              <li>Produce flowers/fruits</li>
              <li><i>Examples: Maple, Oak, Birch</i></li>
            </ul>
          </div>
        </div>
      </div>
    ),
    quiz: [
      {
        id: 'q1',
        text: "Which type of tree typically keeps its leaves year-round?",
        options: ["Broad-leaf", "Conifer (Gymnosperm)", "Deciduous", "Angiosperm"],
        correctIndex: 1,
        explanation: "Conifers are typically 'evergreen', keeping their needles through the winter, unlike deciduous broad-leaf trees."
      }
    ]
  },
  {
    id: 'type',
    title: '2. Simple vs. Compound',
    content: (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-green-900">Clue 1: Leaf Type</h2>
        <p className="text-slate-700">
          This is the most common mistake beginners make. You must identify what counts as "one leaf".
        </p>
        <div className="bg-amber-50 p-4 rounded-lg border-l-4 border-amber-500">
          <p className="font-bold text-amber-900">The Golden Rule:</p>
          <p className="text-amber-800">Find the <strong>Axillary Bud</strong>. Everything growing after the bud is ONE single leaf.</p>
        </div>
        <DiagramSimpleVsCompound />
        <p className="text-slate-700">
          <strong>Compound leaves</strong> are tricky because the "leaflets" look like leaves. But if you look closely at the base of a leaflet, there is <strong>no bud</strong>. The bud is way back at the main woody stem.
        </p>
      </div>
    ),
    quiz: [
      {
        id: 'q2',
        text: "You see a stem with 7 small green 'blades' attached to it. At the base of each blade, there is NO bud. What are you looking at?",
        options: ["7 Simple Leaves", "1 Compound Leaf with 7 Leaflets", "A Conifer", "A Pine Cone"],
        correctIndex: 1,
        explanation: "Since there are no buds at the base of the blades, they are leaflets, making up one single compound leaf."
      }
    ]
  },
  {
    id: 'arrangement',
    title: '3. Arrangement',
    content: (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-green-900">Clue 2: How are they parked?</h2>
        <p className="text-slate-700">
          Look at how the leaves attach to the main branch. This is a massive filter for identification.
        </p>
        <DiagramArrangement />
        <div className="mt-4">
          <h3 className="text-xl font-bold text-green-800">The "MAD Buck" Trick</h3>
          <p className="text-slate-700 mb-2">
            <strong>Opposite</strong> branching is rare. If you see it, the tree is likely one of the <strong>MAD Buck</strong> group:
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
            <div className="bg-slate-100 p-2 rounded"><strong>M</strong>aple</div>
            <div className="bg-slate-100 p-2 rounded"><strong>A</strong>sh</div>
            <div className="bg-slate-100 p-2 rounded"><strong>D</strong>ogwood</div>
            <div className="bg-slate-100 p-2 rounded"><strong>Buck</strong>eye</div>
          </div>
          <p className="text-slate-500 text-sm mt-2 italic">Almost everything else (Oak, Birch, Elm, Cherry) is Alternate.</p>
        </div>
      </div>
    ),
    quiz: [
      {
        id: 'q3',
        text: "You find a tree with leaves growing in pairs directly across from each other. Which tree could it be?",
        options: ["Oak", "Birch", "Maple", "Pine"],
        correctIndex: 2,
        explanation: "Maple is part of the 'MAD Buck' group (Maple, Ash, Dogwood, Buckeye) which have opposite branching."
      }
    ]
  },
  {
    id: 'details',
    title: '4. Margins & Venation',
    content: (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-green-900">Clue 3 & 4: Edges and Veins</h2>
        <p className="text-slate-700">
          Once you know the type and arrangement, look closer at the leaf blade itself.
        </p>

        <h3 className="font-bold text-lg text-green-800 mt-6">Leaf Margin (The Edge)</h3>
        <DiagramMargins />
        <ul className="list-disc pl-5 space-y-1 text-slate-700">
          <li><strong>Entire:</strong> Smooth edge (e.g., Dogwood).</li>
          <li><strong>Serrated:</strong> Teeth like a saw (e.g., Cherry, Birch).</li>
          <li><strong>Lobed:</strong> Deep indents/sinuses (e.g., Oak, Maple).</li>
        </ul>

        <h3 className="font-bold text-lg text-green-800 mt-6">Venation (The Veins)</h3>
        <DiagramVenation />
        <p className="text-slate-700">
          Hold the leaf up to the light. <strong>Pinnate</strong> veins branch off a central spine (like a feather). <strong>Palmate</strong> veins radiate from one spot (like fingers from a palm).
        </p>
      </div>
    ),
    quiz: [
      {
        id: 'q4',
        text: "A leaf has veins that radiate outward from a single point at the base, like fingers on a hand. This is:",
        options: ["Pinnate", "Palmate", "Parallel", "Reticulate"],
        correctIndex: 1,
        explanation: "Palmate venation resembles the palm of a hand."
      }
    ]
  },
  {
    id: 'final',
    title: '5. Final Challenge',
    content: (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-green-900">Put It All Together</h2>
        <p className="text-slate-700">
          You are now equipped with the 4-step framework for identification.
        </p>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-lg mb-4">Summary Checklist</h3>
          <ol className="list-decimal pl-5 space-y-2 font-medium text-slate-700">
            <li><strong>Type:</strong> Simple or Compound? (Find the bud!)</li>
            <li><strong>Arrangement:</strong> Opposite or Alternate? (MAD Buck?)</li>
            <li><strong>Margin:</strong> Entire, Serrated, or Lobed?</li>
            <li><strong>Venation:</strong> Pinnate or Palmate?</li>
          </ol>
        </div>
        <p className="mt-4">
          Complete the final exam to earn your "Leaf Detective" badge.
        </p>
      </div>
    ),
    quiz: [
      {
        id: 'f1',
        text: "Scenario: You see a tree with opposite branching. The leaves are simple, have lobed edges, and palmate venation. What is it?",
        options: ["Oak", "Maple", "Hickory", "Birch"],
        correctIndex: 1,
        explanation: "Opposite + Simple + Lobed + Palmate is the classic signature of a Maple tree."
      },
      {
        id: 'f2',
        text: "Scenario: A tree has alternate branching. The 'leaf' is actually 15 serrated leaflets on one stem. There is a bud only at the base of the main stem.",
        options: ["Maple", "Dogwood", "Walnut (Compound)", "Pine"],
        correctIndex: 2,
        explanation: "Alternate branching rules out Maples/Dogwoods. The compound structure (leaflets) points to Walnut, Hickory, or Ash (but Ash is opposite!)."
      },
      {
        id: 'f3',
        text: "Which of these trees is NOT part of the 'Opposite' branching group?",
        options: ["Maple", "Ash", "Oak", "Dogwood"],
        correctIndex: 2,
        explanation: "Remember MAD Buck. Oak is not in the list; Oaks are Alternate."
      }
    ]
  }
];

/**
 * --- COMPONENTS ---
 */

const ProgressBar = ({ progress, total }: { progress: number; total: number }) => {
  const percentage = Math.min(100, Math.max(0, (progress / total) * 100));
  return (
    <div className="w-full bg-slate-200 rounded-full h-2.5 mt-2">
      <div
        className="bg-green-600 h-2.5 rounded-full transition-all duration-500 ease-out"
        style={{ width: `${percentage}%` }}
      ></div>
    </div>
  );
};

export default function App() {
  // --- STATE ---
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
  const [userProgress, setUserProgress] = useState<UserProgress>({
    completedModules: [],
    currentModuleId: LESSONS[0].id,
    quizScores: {}
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number | null>>({});
  const [showExplanation, setShowExplanation] = useState<Record<string, boolean>>({});

  // --- EFFECTS ---

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUserProgress(parsed);
        // Find index of saved current module
        const idx = LESSONS.findIndex(l => l.id === parsed.currentModuleId);
        if (idx !== -1) setCurrentModuleIndex(idx);
      } catch (e) {
        console.error("Failed to load progress", e);
      }
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userProgress));
  }, [userProgress]);

  // --- HANDLERS ---

  const handleModuleSelect = (index: number) => {
    // Only allow navigation if previous module is complete or it's the first one
    const targetModule = LESSONS[index];
    const prevModule = LESSONS[index - 1];

    const isUnlocked = index === 0 || (prevModule && userProgress.completedModules.includes(prevModule.id));

    if (isUnlocked) {
      setCurrentModuleIndex(index);
      setUserProgress(prev => ({ ...prev, currentModuleId: targetModule.id }));
      setSidebarOpen(false); // Close sidebar on mobile on selection
      // Reset quiz state for the new module view
      setQuizAnswers({});
      setShowExplanation({});
    }
  };

  const handleQuizAnswer = (qId: string, optionIndex: number) => {
    setQuizAnswers(prev => ({ ...prev, [qId]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    const currentModule = LESSONS[currentModuleIndex];
    if (!currentModule.quiz) return;

    let correctCount = 0;
    let allAnswered = true;

    currentModule.quiz.forEach(q => {
      if (quizAnswers[q.id] === undefined) allAnswered = false;
      if (quizAnswers[q.id] === q.correctIndex) correctCount++;
    });

    if (!allAnswered) {
      alert("Please answer all questions before submitting.");
      return;
    }

    // Show explanations
    const newExplanations: Record<string, boolean> = {};
    currentModule.quiz.forEach(q => newExplanations[q.id] = true);
    setShowExplanation(newExplanations);

    const score = (correctCount / currentModule.quiz.length) * 100;

    // Update progress
    setUserProgress(prev => {
      const newScores = { ...prev.quizScores, [currentModule.id]: score };
      const newCompleted = [...prev.completedModules];
      if (score >= 70 && !newCompleted.includes(currentModule.id)) {
        newCompleted.push(currentModule.id);
      }
      return {
        ...prev,
        quizScores: newScores,
        completedModules: newCompleted
      };
    });
  };

  const handleNextLesson = () => {
    if (currentModuleIndex < LESSONS.length - 1) {
      handleModuleSelect(currentModuleIndex + 1);
    }
  };

  const handleRetryQuiz = () => {
    const currentModule = LESSONS[currentModuleIndex];
    if (!currentModule.quiz) return;

    // Reset explanations for this module to unlock the quiz
    const newExplanations = { ...showExplanation };
    currentModule.quiz.forEach(q => delete newExplanations[q.id]);
    setShowExplanation(newExplanations);
  };

  // --- RENDER HELPERS ---

  const currentModule = LESSONS[currentModuleIndex];
  const isComplete = userProgress.completedModules.includes(currentModule.id);
  const currentScore = userProgress.quizScores[currentModule.id];
  const hasQuiz = currentModule.quiz && currentModule.quiz.length > 0;
  const isQuizSubmitted = hasQuiz && !!showExplanation[currentModule.quiz![0].id];

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans text-slate-900">

      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg lg:hidden"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="bg-green-100 p-2 rounded-lg text-green-700">
            <TreeDeciduous size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Leaf ID Master</h1>
            <p className="text-xs text-slate-500 hidden sm:block">Grade 9-10 Biology Module</p>
          </div>
        </div>
        <div className="w-1/3 max-w-xs hidden sm:block">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Progress</span>
            <span>{Math.round((userProgress.completedModules.length / LESSONS.length) * 100)}%</span>
          </div>
          <ProgressBar progress={userProgress.completedModules.length} total={LESSONS.length} />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar Navigation */}
        <aside className={`
          fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out z-20 pt-16 lg:pt-0 lg:relative lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="p-4">
            <h3 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-4">Modules</h3>
            <div className="space-y-2">
              {LESSONS.map((lesson, idx) => {
                const isLocked = idx > 0 && !userProgress.completedModules.includes(LESSONS[idx-1].id);
                const isActive = idx === currentModuleIndex;
                const isDone = userProgress.completedModules.includes(lesson.id);

                return (
                  <button
                    key={lesson.id}
                    onClick={() => handleModuleSelect(idx)}
                    disabled={isLocked}
                    className={`
                      w-full text-left p-3 rounded-lg flex items-center justify-between text-sm transition-colors
                      ${isActive ? 'bg-green-50 text-green-800 font-medium border border-green-200' : 'hover:bg-slate-50 text-slate-600'}
                      ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${isDone ? 'bg-green-500 text-white' : isActive ? 'bg-green-200 text-green-800' : 'bg-slate-200'}`}>
                        {idx + 1}
                      </span>
                      <span className="truncate w-32">{lesson.title}</span>
                    </div>
                    {isDone ? <CheckCircle size={16} className="text-green-500" /> : isLocked && <Lock size={16} className="text-slate-300" />}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="absolute bottom-0 w-full p-4 border-t border-slate-100">
            <button
              onClick={() => {
                if(window.confirm("Reset all progress?")) {
                  localStorage.removeItem(STORAGE_KEY);
                  window.location.reload();
                }
              }}
              className="flex items-center gap-2 text-xs text-slate-400 hover:text-red-500 transition-colors"
            >
              <RefreshCw size={12} /> Reset Progress
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <div className="max-w-3xl mx-auto pb-20">

            {/* Lesson Content */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
              <div className="p-6 md:p-8">
                {currentModule.content}
              </div>
            </div>

            {/* Quiz Section */}
            {hasQuiz && (
              <div className="bg-slate-900 text-slate-100 rounded-2xl shadow-lg overflow-hidden mb-8">
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                  <h3 className="font-bold text-xl flex items-center gap-2">
                    <Award className="text-yellow-400" />
                    {currentModuleIndex === LESSONS.length - 1 ? "Final Exam" : "Knowledge Check"}
                  </h3>
                  {currentScore !== undefined && (
                    <span className={`text-sm font-bold px-3 py-1 rounded-full ${currentScore >= 70 ? 'bg-green-600 text-white' : 'bg-red-500 text-white'}`}>
                      Score: {Math.round(currentScore)}%
                    </span>
                  )}
                </div>

                <div className="p-6 space-y-6">
                  {currentModule.quiz?.map((q, idx) => {
                    const isAnswered = quizAnswers[q.id] !== undefined;
                    const isCorrect = quizAnswers[q.id] === q.correctIndex;
                    const showFeedback = showExplanation[q.id];

                    return (
                      <div key={q.id} className="space-y-3">
                        <p className="font-medium text-lg"><span className="text-slate-400 mr-2">{idx + 1}.</span> {q.text}</p>
                        <div className="grid gap-2">
                          {q.options.map((opt, optIdx) => {
                            let btnClass = "text-left p-3 rounded-lg border transition-all ";

                            if (showFeedback) {
                              if (optIdx === q.correctIndex) btnClass += "bg-green-900/50 border-green-500 text-green-100";
                              else if (quizAnswers[q.id] === optIdx) btnClass += "bg-red-900/50 border-red-500 text-red-100 opacity-50";
                              else btnClass += "bg-slate-800 border-slate-700 opacity-50";
                            } else {
                              if (quizAnswers[q.id] === optIdx) btnClass += "bg-blue-600 border-blue-500 shadow-md transform scale-[1.01]";
                              else btnClass += "bg-slate-800 border-slate-700 hover:bg-slate-700 hover:border-slate-600";
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => !showFeedback && handleQuizAnswer(q.id, optIdx)}
                                disabled={showFeedback}
                                className={btnClass}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {showFeedback && (
                          <div className={`text-sm p-3 rounded bg-slate-800/50 border-l-2 ${isCorrect ? 'border-green-500' : 'border-red-500'}`}>
                            <p className="font-bold mb-1">{isCorrect ? 'Correct!' : 'Incorrect'}</p>
                            <p className="text-slate-300">{q.explanation}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="p-6 bg-slate-800 border-t border-slate-700 flex justify-end">
                  {isQuizSubmitted && (!isComplete || (currentScore !== undefined && currentScore < 70)) ? (
                    <button
                      onClick={handleRetryQuiz}
                      className="bg-yellow-600 hover:bg-yellow-500 text-white px-6 py-2 rounded-lg font-bold transition-colors shadow-lg shadow-yellow-900/20"
                    >
                      Try Again
                    </button>
                  ) : !isQuizSubmitted ? (
                    <button
                      onClick={handleSubmitQuiz}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-bold transition-colors shadow-lg shadow-blue-900/20"
                    >
                      Submit Answers
                    </button>
                  ) : (
                    <div className="text-green-400 font-bold flex items-center gap-2">
                      <CheckCircle /> Module Complete
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="flex justify-between items-center mt-8">
              <button
                onClick={() => handleModuleSelect(currentModuleIndex - 1)}
                disabled={currentModuleIndex === 0}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent transition-colors font-medium"
              >
                <ChevronLeft size={20} /> Previous
              </button>

              {isComplete && currentModuleIndex < LESSONS.length - 1 && (
                <button
                  onClick={handleNextLesson}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-600/20 transition-all transform hover:-translate-y-0.5 font-bold"
                >
                  Next Lesson <ChevronRight size={20} />
                </button>
              )}
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}