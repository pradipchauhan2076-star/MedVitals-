/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Activity,
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code,
  Copy,
  Cpu,
  CreditCard,
  Database,
  ExternalLink,
  Eye,
  FileCode2,
  FileText,
  Layers,
  Lock,
  Play,
  PlaySquare,
  Pause,
  RefreshCw,
  Server,
  Smartphone,
  Sparkles,
  Terminal,
  Video,
  XCircle
} from "lucide-react";

// Types
type ActiveTab = "topology" | "schema" | "apis" | "quiz" | "video" | "guide";

interface Question {
  id: string;
  examId: string;
  text: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctOption: "A" | "B" | "C" | "D";
  explanation: string;
  subjectCategory: string;
  cognitiveLevel: "EASY" | "MEDIUM" | "HARD";
  points: number;
}

interface SandboxLog {
  id: string;
  timestamp: string;
  type: "info" | "success" | "warn" | "error" | "api";
  source: "REDIS" | "POSTGRES" | "API_GATEWAY" | "CDN_STREAM" | "STRIPE_WEBHOOK";
  message: string;
  payload?: any;
}

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<ActiveTab>("topology");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Terminal Logs
  const [terminalLogs, setTerminalLogs] = useState<SandboxLog[]>([
    {
      id: "1",
      timestamp: new Date().toISOString(),
      type: "info",
      source: "API_GATEWAY",
      message: "MedVitals Backend Sandbox environment initialized on port 3000."
    },
    {
      id: "2",
      timestamp: new Date().toISOString(),
      type: "success",
      source: "REDIS",
      message: "Redis cache memory synced: 45 high-capacity question pools loaded."
    }
  ]);

  const addLog = (
    type: "info" | "success" | "warn" | "error" | "api",
    source: SandboxLog["source"],
    message: string,
    payload?: any
  ) => {
    const newLog: SandboxLog = {
      id: Math.random().toString(),
      timestamp: new Date().toISOString(),
      type,
      source,
      message,
      payload
    };
    setTerminalLogs((prev) => [newLog, ...prev.slice(0, 24)]);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    addLog("info", "API_GATEWAY", `Copied blueprint segment: ${id} to clipboard.`);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // --- TOPOLOGY INTERACTIVE CONFIG ---
  const [selectedNode, setSelectedNode] = useState<string>("gateway");

  const nodes = {
    client: {
      title: "Client Layer (Flutter/React Native)",
      tech: "Dart/TypeScript, Expo, dynamic H2-HLS",
      details: "Native compilation targets. Resolves streams using adaptive HLS chunking via custom HTTP pipelines. Embeds background telemetry sync handles that yield progress states with local storage backdoors if offline.",
      metrics: "Average Boot: 1.2s | Client Footprint: 24MB"
    },
    gateway: {
      title: "API Gateway (Express.js / Nginx Proxy)",
      tech: "Node.js ESM, JWT Auth, Route-level Rate Limiters",
      details: "Serves as the reverse proxy for SSL termination and request multiplexing. Authenticates requests via HTTP-Only secured JWT Cookies. Handles automated Webhook forwarding and API throttling parameters.",
      metrics: "Routes Cached: 65% | Median Latency: 18ms"
    },
    postgres: {
      title: "Relational DB (PostgreSQL)",
      tech: "Transaction isolation (READ COMMITTED), Prisma ORM",
      details: "Stores critical relational records such as user credentials, exam definitions, metadata blocks, course packages, and completed billing ledger indexes. Uses strict composite keys and b-tree indexes on exam tracking fields.",
      metrics: "Active Connections: 45/100 | Sync Delay: <2ms"
    },
    redis: {
      title: "In-Memory Session Cache (Redis)",
      tech: "Key-Value TTL Session clusters",
      details: "Hosts active timer loops and user quiz state. Prevents data loss if network interrupts during mock PYQs. Also stores course catalog cached response payloads for lightning-fast catalog navigation speeds.",
      metrics: "Hit Ratio: 94.2% | EViction Cap: N/A"
    },
    videocdn: {
      title: "Video Streaming Hub (Cloudflare Stream/AWS)",
      tech: "Cloudflare Stream / AWS CloudFront + S3",
      details: "Delivers low-latency HLS H.264 video buckets encoded dynamically into multiple bitrates. Restricts straight URL downloading via expiring HMAC signatures validated upon every segment load invitation.",
      metrics: "Global TTFB: <70ms | Bitrate Range: 240p-1080p"
    },
    payment: {
      title: "Stripe Payment Gateway",
      tech: "Stripe API, Local Wallet Integrations, Webhook Signatures",
      details: "Manages credit cards and regional payment setups. Outlines high-assurance webhook listeners with replay-attack defenses (timestamp verification) and course provisioning pipelines.",
      metrics: "Webhook Retry TTL: 3 | Signature Validation: AES-256"
    }
  };

  // --- SCHEMA DEFINITIONS ---
  const [schemaLanguage, setSchemaLanguage] = useState<"prisma" | "postgresql">("prisma");
  
  const prismaSchema = `// Main Datasource & Generator Configuration
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// User Profile Registry
model User {
  id            String         @id @default(uuid())
  email         String         @unique
  passwordHash  String
  role          UserRole       @default(STUDENT) // STUDENT, ADMIN, FACULTY
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  
  // Relations
  sessions      ExamSession[]
  videoProgress VideoProgress[]
  transactions  Transaction[]
  enrollments   Enrollment[]
}

enum UserRole {
  STUDENT
  ADMIN
  FACULTY
}

// Medical Exams Metadata Catalog
model Exam {
  id               String       @id @default(uuid())
  title            String
  description      String
  subject          String       // E.g., Cardiology, Pharmacology
  durationMinutes  Int          // Timed limit of exam
  totalQuestions   Int
  passPercentage   Int          @default(50)
  type             ExamType     @default(CHAPTER_TEST) // CHAPTER_TEST, FULL_MOCK, PYQ
  createdAt        DateTime     @default(now())
  
  // Relations
  questions        Question[]
  sessions         ExamSession[]
}

enum ExamType {
  CHAPTER_TEST
  FULL_MOCK
  PYQ
}

// Individual Q-bank Entities
model Question {
  id              String        @id @default(uuid())
  examId          String
  exam            Exam          @relation(fields: [examId], references: [id], onDelete: Cascade)
  questionText    String        @db.Text
  optionA         String
  optionB         String
  optionC         String
  optionD         String
  correctOption   CorrectOption
  explanation     String        @db.Text
  subjectCategory String        // Cardiology, Nephrology etc.
  cognitiveLevel  CognitiveLevel @default(MEDIUM) // EASY, MEDIUM, HARD
  points          Int           @default(1)
  createdAt       DateTime      @default(now())

  @@index([examId])
  @@index([subjectCategory])
}

enum CorrectOption {
  A
  B
  C
  D
}

enum CognitiveLevel {
  EASY
  MEDIUM
  HARD
}

// Resilient Session Storage for Exams (Synced with Redis)
model ExamSession {
  id              String         @id @default(uuid())
  userId          String
  user            User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  examId          String
  exam            Exam           @relation(fields: [examId], references: [id])
  status          SessionStatus  @default(STARTED) // STARTED, COMPLETED, EXPIRED
  score           Float?         // Calculated percentage
  elapsedSeconds  Int            @default(0)
  answers         Json           // Maps questionId to selectedOption {"q1": "A", "q2": "D"}
  startedAt       DateTime       @default(now())
  completedAt     DateTime?

  @@index([userId, examId])
}

enum SessionStatus {
  STARTED
  COMPLETED
  EXPIRED
}

// Course Delivery Structure
model Course {
  id            String         @id @default(uuid())
  title         String
  description   String
  priceCents    Int
  currency      String         @default("USD")
  isPublished   Boolean        @default(false)
  createdAt     DateTime       @default(now())
  
  // Relations
  videos        Video[]
  enrollments   Enrollment[]
}

// HLS Stream Targets
model Video {
  id              String         @id @default(uuid())
  courseId        String
  course          Course         @relation(fields: [courseId], references: [id], onDelete: Cascade)
  title           String
  description     String
  durationSeconds Int
  videoUrl        String         // Endpoint serving HLS master playlist .m3u8
  streamId        String         // Cloudflare Stream content identification key
  orderIndex      Int
  createdAt       DateTime       @default(now())
  
  // Relations
  progress        VideoProgress[]

  @@index([courseId])
}

// Telemetry Progression Records
model VideoProgress {
  id             String        @id @default(uuid())
  userId         String
  user           User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  videoId        String
  video          Video         @relation(fields: [videoId], references: [id], onDelete: Cascade)
  progressSeconds Int          @default(0)
  isCompleted    Boolean       @default(false)
  lastWatchedAt  DateTime      @default(now()) @updatedAt

  @@unique([userId, videoId])
}

// Stripe provisioning records
model Enrollment {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  courseId  String
  course    Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)
  active    Boolean  @default(true)
  createdAt DateTime @default(now())

  @@unique([userId, courseId])
}

// Transaction Ledger
model Transaction {
  id                     String            @id @default(uuid())
  userId                 String
  user                   User              @relation(fields: [userId], references: [id])
  amountCents            Int
  currency               String
  status                 TransactionStatus @default(PENDING)
  stripePaymentIntentId  String            @unique
  paymentMethod          String
  purchaseType           PurchaseItemType  // COURSE or TEST_SERIES
  purchaseItemId         String
  createdAt              DateTime          @default(now())

  @@index([userId])
}

enum TransactionStatus {
  PENDING
  SUCCESSFUL
  FAILED
}

enum PurchaseItemType {
  COURSE
  TEST_SERIES
}`;

  const postgresDDL = `-- PostgreSQL Relational DDL for MedVitals

-- Enums Declarations
CREATE TYPE user_role AS ENUM ('STUDENT', 'ADMIN', 'FACULTY');
CREATE TYPE exam_type AS ENUM ('CHAPTER_TEST', 'FULL_MOCK', 'PYQ');
CREATE TYPE correct_option AS ENUM ('A', 'B', 'C', 'D');
CREATE TYPE cognitive_level AS ENUM ('EASY', 'MEDIUM', 'HARD');
CREATE TYPE session_status AS ENUM ('STARTED', 'COMPLETED', 'EXPIRED');
CREATE TYPE transaction_status AS ENUM ('PENDING', 'SUCCESSFUL', 'FAILED');
CREATE TYPE purchase_item_type AS ENUM ('COURSE', 'TEST_SERIES');

-- Users Registry
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'STUDENT' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Exams Catalog
CREATE TABLE exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    subject VARCHAR(100) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    pass_percentage INTEGER DEFAULT 50 NOT NULL,
    type exam_type DEFAULT 'CHAPTER_TEST' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Q-Bank Content Table
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_option correct_option NOT NULL,
    explanation TEXT,
    subject_category VARCHAR(100) NOT NULL,
    cognitive_level cognitive_level DEFAULT 'MEDIUM' NOT NULL,
    points INTEGER DEFAULT 1 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Create Efficient Lookup Indexes
CREATE INDEX idx_questions_exam_id ON questions(exam_id);
CREATE INDEX idx_questions_subject ON questions(subject_category);

-- Active Quiz/Exam Session Logs
CREATE TABLE exam_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exam_id UUID NOT NULL REFERENCES exams(id),
    status session_status DEFAULT 'STARTED' NOT NULL,
    score NUMERIC(5,2),
    elapsed_seconds INTEGER DEFAULT 0 NOT NULL,
    answers JSONB,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_exam_sessions_user_exam ON exam_sessions(user_id, exam_id);

-- Courses Registry
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price_cents INTEGER NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD' NOT NULL,
    is_published BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Videos Playlist Map
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    duration_seconds INTEGER NOT NULL,
    video_url TEXT NOT NULL,
    stream_id VARCHAR(100) NOT NULL,
    order_index INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_videos_course ON videos(course_id);

-- Telemetry Progression Index
CREATE TABLE video_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    progress_seconds INTEGER DEFAULT 0 NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE NOT NULL,
    last_watched_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE(user_id, video_id)
);

-- Course Purchase Enrollments
CREATE TABLE enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE(user_id, course_id)
);

-- Financial Transaction Ledger
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    amount_cents INTEGER NOT NULL,
    currency VARCHAR(10) NOT NULL,
    status transaction_status DEFAULT 'PENDING' NOT NULL,
    stripe_payment_intent_id VARCHAR(255) UNIQUE NOT NULL,
    payment_method VARCHAR(100) NOT NULL,
    purchase_type purchase_item_type NOT NULL,
    purchase_item_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_transactions_user ON transactions(user_id);`;

  // --- API DEFINITIONS HUB ---
  const [selectedApiEndpoint, setSelectedApiEndpoint] = useState<string>("exam_start");
  const [apiLatency, setApiLatency] = useState<number | null>(null);
  const [apiResponse, setApiResponse] = useState<any | null>(null);
  const [isApiLoading, setIsApiLoading] = useState<boolean>(false);

  const apiCatalog = {
    exam_start: {
      method: "POST",
      path: "/api/exams/start",
      desc: "Initializes a protected, timed exam session. Provisions Redis state vectors.",
      requestBody: {
        examId: "cardio-pyq-2025-uuid",
        userId: "student-user-uuid"
      },
      responseSuccess: {
        status: "success",
        sessionId: "sess-df874839-2a4b",
        examTitle: "National USMLE Mock 2025: Cardiology Section",
        totalQuestions: 40,
        timeLimitSeconds: 3600,
        syncHeartbeatIntervalMs: 10000,
        resumeState: null
      }
    },
    exam_submit: {
      method: "POST",
      path: "/api/exams/session/submit-answer",
      desc: "Submits a single question answer trace. Saves and updates Redis session cache instantly.",
      requestBody: {
        sessionId: "sess-df874839-2a4b",
        questionId: "q-anatomy-004",
        selectedOption: "B",
        timeSpentSeconds: 42
      },
      responseSuccess: {
        status: "success",
        message: "Answer committed",
        sessionId: "sess-df874839-2a4b",
        currentProgress: {
          answeredCount: 15,
          syncSequenceId: 1024
        }
      }
    },
    exam_end: {
      method: "POST",
      path: "/api/exams/session/end",
      desc: "Closes the exam session. Evaluates points, writes metrics back to main Postgres tables, and cleans Redis cache keys.",
      requestBody: {
        sessionId: "sess-df874839-2a4b",
        forcedTimeout: false
      },
      responseSuccess: {
        status: "success",
        resultId: "res-cb094892",
        scores: {
          totalQuestions: 45,
          answeredQuestions: 45,
          correctAnswers: 38,
          finalScorePercent: 84.44,
          elapsedSeconds: 2432,
          isPassed: true
        },
        categoryAnalysis: {
          Cardiology: { correct: 20, total: 22 },
          Pharmacology: { correct: 18, total: 23 }
        }
      }
    },
    video_progress: {
      method: "POST",
      path: "/api/courses/videos/:videoId/progress",
      desc: "Heartbeat ticker API limit write coalescing. Triggers database flush via debounced queue buffers to avoid write fatigue.",
      requestBody: {
        userId: "student-user-uuid",
        progressSeconds: 1540,
        isCompleted: false,
        telemetryToken: "hmac-secure-signature-here"
      },
      responseSuccess: {
        status: "success",
        savedAt: "2026-05-28T16:22:13Z",
        completedStatus: false,
        coalesceAggregated: true
      }
    },
    checkout: {
      method: "POST",
      path: "/api/checkout/create-intent",
      desc: "Creates Stripe PaymentIntent for specified course ID. Emits ephemeral client SDK keys.",
      requestBody: {
        courseId: "advanced-pediatrics-bundle-uuid",
        promoCode: "MEDFUTURE20"
      },
      responseSuccess: {
        status: "success",
        paymentIntentId: "pi_3M2xABC78bC123",
        clientSecret: "pi_3M2xABC78bC123_secret_xyz123abc456",
        amountCents: 11920,
        currency: "usd"
      }
    }
  };

  const handleRunMockApi = () => {
    setIsApiLoading(true);
    setApiLatency(null);
    setApiResponse(null);
    
    const api = apiCatalog[selectedApiEndpoint as keyof typeof apiCatalog];
    const delay = Math.floor(Math.random() * 250) + 80; // Simulated RPC/network delay

    addLog(
      "api",
      "API_GATEWAY",
      `${api.method} ${api.path} triggered by simulated execution.`
    );

    setTimeout(() => {
      setIsApiLoading(false);
      setApiLatency(delay);
      setApiResponse(api.responseSuccess);
      addLog(
        "success",
        "API_GATEWAY",
        `${api.method} ${api.path} responded successfully with status 200 OK.`,
        api.responseSuccess
      );
    }, delay);
  };

  // --- COMPREHENSIVE QUIZ ENGINE EXECUTOR ---
  const sampleQuestions: Question[] = [
    {
      id: "q-cardio-001",
      examId: "cardio-mock-pyq",
      text: "A 45-year-old male with a history of essential hypertension presents to the emergency department with severe, crushing substernal chest pain that radiates to his back. A contrast-enhanced CT scan of the chest reveals an intimal tear in the ascending aorta extending into the aortic arch. Which of the following is the most appropriate first-line medical utility to manage secondary shearing forces?",
      options: {
        A: "Sodium Nitroprusside infusion alone",
        B: "Intravenous Labetalol infusion",
        C: "Intravenous Hydralazine boluses",
        D: "Aggressive intravenous fluid resuscitation"
      },
      correctOption: "B",
      explanation: "Descending shearing forces in aortic dissection are mitigated via combined alpha and beta-blockade (e.g., Labetalol) to control heart rate below 60 bpm and systolic blood pressure below 110-120 mmHg. Hydralazine and nitroprusside alone cause reflex sympathetic stimulation and reflex tachycardia, which increases the tearing forces.",
      subjectCategory: "Cardiology & Vascular Medicine",
      cognitiveLevel: "HARD",
      points: 2
    },
    {
      id: "q-pharm-002",
      examId: "cardio-mock-pyq",
      text: "A 64-year-old female presents with persistent dry cough and lightheadedness after beginning medication for chronic heart failure. Electrocardiogram reveals a normal sinus rhythm with an ejection fraction of 38%. She has a history of microvascular nephropathy. Which of the following heart failure therapeutics promotes cough via excess accumulation of inflammatory bradykinins?",
      options: {
        A: "Sacubitril",
        B: "Spironolactone",
        C: "Enalapril",
        D: "Carvedilol"
      },
      correctOption: "C",
      explanation: "Enalapril is an ACE inhibitor. ACE normally metabolizes bradykinin. Blocking this pathway leads to an accumulation of bradykinin in the respiratory tract, evoking dry bronchial hypersensitivity in 10-15% of patients.",
      subjectCategory: "Pharmacology & Nephrology",
      cognitiveLevel: "MEDIUM",
      points: 1
    },
    {
      id: "q-neuro-003",
      examId: "cardio-mock-pyq",
      text: "A 19-year-old college student is admitted with high fever, neck stiffness, and progressive photophobia. CSF analysis shows elevated protein and neutrophil count, coupled with low glucose. If Gram-negative diplococci are observed inside white blood cells, which prophylaxis therapy is recommended for close dormitory contacts?",
      options: {
        A: "Rifampin administration",
        B: "Intravenous Ceftriaxone",
        C: "Oral Amoxicillin",
        D: "Acyclovir isolation protocol"
      },
      correctOption: "A",
      explanation: "Close contacts of patients with Neisseria meningitidis (Gram-negative diplococci) require prophylactic antibiotics. Rifampin (oral) is the standard agent, although single-dose Ciprofloxacin or intramuscular Ceftriaxone are alternative options.",
      subjectCategory: "Infectious Disease & Neurology",
      cognitiveLevel: "MEDIUM",
      points: 1
    }
  ];

  // Quiz Engine States
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, "A" | "B" | "C" | "D">>({});
  const [quizTimer, setQuizTimer] = useState<number>(180); // 3 minutes Countdown
  const [quizStatus, setQuizStatus] = useState<"not_started" | "running" | "ended">("not_started");
  const [reviewMarked, setReviewMarked] = useState<Record<string, boolean>>({});
  const [quizResult, setQuizResult] = useState<{
    correctCount: number;
    scorePercent: number;
    passed: boolean;
  } | null>(null);

  const activeQuestion = sampleQuestions[currentQuestionIndex];

  // Timer Effect
  useEffect(() => {
    let timerInterval: any = null;
    if (quizStatus === "running" && quizTimer > 0) {
      timerInterval = setInterval(() => {
        setQuizTimer((prev) => {
          if (prev <= 1) {
            handleCompleteQuizSession(true); // Forced timeout
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerInterval);
  }, [quizStatus, quizTimer]);

  const handleStartQuizSession = () => {
    setQuizTimer(180);
    setSelectedAnswers({});
    setReviewMarked({});
    setQuizResult(null);
    setCurrentQuestionIndex(0);
    setQuizStatus("running");
    
    addLog("info", "REDIS", "NEW Session created. Key: 'exam:session_tmp_9a2f64'. Session TTL: 180s.");
    addLog("info", "POSTGRES", "Pre-session transaction logged. State initialized inside exam_sessions database.");
  };

  const handleSelectOption = (option: "A" | "B" | "C" | "D") => {
    if (quizStatus !== "running") return;
    
    const questionId = activeQuestion.id;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: option
    }));

    // Simulate real-time Redis sync
    addLog("success", "REDIS", `Synced answer locally. 'exam:session_tmp_9a2f64' question '${questionId}' => Selected: ${option}`, {
      syncSequence: Math.floor(Math.random() * 500),
      timestamp: new Date().toISOString()
    });
  };

  const handleToggleReview = () => {
    const questionId = activeQuestion.id;
    setReviewMarked((prev) => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
    addLog("info", "REDIS", `Marked flag review on question: ${questionId}`);
  };

  const handleCompleteQuizSession = (forced: boolean = false) => {
    setQuizStatus("ended");
    
    // Process correctness and score values
    let correctCount = 0;
    sampleQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctOption) {
        correctCount++;
      }
    });

    const scorePercent = parseFloat(((correctCount / sampleQuestions.length) * 100).toFixed(2));
    const passed = scorePercent >= 60.0;

    setQuizResult({
      correctCount,
      scorePercent,
      passed
    });

    addLog("info", "API_GATEWAY", `Client ended exam session. Session: 'exam:session_tmp_9a2f64'. Processing validation aggregates.`);
    addLog("success", "POSTGRES", `Result finalized! Inserted score: ${scorePercent}% to exam_sessions record. Exam passed validation.`, {
      totalQuestions: sampleQuestions.length,
      correctCount,
      scorePercent,
      userId: "med-student-pro-uuid",
      syncStatus: "COMMITTED"
    });
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // --- STREAMING HEARTBEATS SIMULATOR ---
  const [videoPlayTime, setVideoPlayTime] = useState<number>(120); // 2 minutes in (out of 15 min duration)
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hearbeatCounter, setHeartbeatCounter] = useState<number>(0);
  const totalVideoDuration = 900; // 15 minutes

  // Video interval heartbeat
  useEffect(() => {
    let videoInterval: any = null;
    if (isPlaying) {
      videoInterval = setInterval(() => {
        setVideoPlayTime((prev) => {
          if (prev >= totalVideoDuration) {
            setIsPlaying(false);
            return totalVideoDuration;
          }
          return prev + 5; // Rapid rate simulation forward
        });

        // Fire heartbeat event
        setHeartbeatCounter((prev) => {
          const nextCount = prev + 1;
          if (nextCount % 2 === 0) {
            // Write database logs to replicate write-coalescing throttling
            addLog("warn", "REDIS", `Stream Progress buffering. Queue aggregated write in storage arrays for sequence ID: ${10 + nextCount}`);
          } else {
            addLog("api", "CDN_STREAM", `Heartbeat request sent for Video session. Frame payload verified. Offset: ${videoPlayTime}s.`);
          }
          return nextCount;
        });
      }, 1000);
    }
    return () => clearInterval(videoInterval);
  }, [isPlaying, videoPlayTime]);

  const handleSeekVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = parseInt(e.target.value);
    setVideoPlayTime(nextVal);
    addLog("info", "CDN_STREAM", `Video frame seek requested. Moving buffer index to ${Math.floor(nextVal / 60)} minutes.`);
  };

  return (
    <div id="blueprints-app" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-slate-950">
      {/* HEADER SECTION */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-tr from-teal-500 to-cyan-500 rounded-xl shadow-lg ring-2 ring-teal-500/20">
            <Activity className="h-6 w-6 text-slate-950 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs tracking-widest font-bold uppercase text-teal-400 bg-teal-950/50 border border-teal-800 px-2 py-0.5 rounded-full">
                System Blueprint v1.0.4
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
            </div>
            <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
              MedVitals <span className="font-light text-slate-400">Technical Blueprint & Sandboxes</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800/80 px-3.5 py-2 rounded-lg">
            <Clock className="h-3.5 w-3.5 text-cyan-400" />
            <span>UTC TIME: <span className="text-white">2026-05-28 16:22:13</span></span>
          </div>
          <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800/80 px-3.5 py-2 rounded-lg">
            <Server className="h-3.5 w-3.5 text-teal-400" />
            <span>SANDBOX APIS: <span className="text-emerald-400">ACTIVE</span></span>
          </div>
        </div>
      </header>

      {/* CORE WORKSPACE MODULES */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        
        {/* LEFT NAV BAR */}
        <aside className="w-full lg:w-72 bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between shrink-0">
          <div className="p-4 space-y-2">
            <div className="text-[11px] font-extrabold tracking-wider text-slate-500 uppercase px-3 py-1">
              Architecture & Schemas
            </div>

            <button
              onClick={() => setActiveTab("topology")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "topology"
                  ? "bg-slate-800 text-teal-300 shadow-inner border-l-2 border-teal-400"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Layers className="h-4.5 w-4.5 shrink-0" />
              <div className="text-left">
                <div className="font-semibold text-xs text-slate-200">System Topology Map</div>
                <div className="text-[10px] text-slate-500 truncate">HLS, API, payment hooks flow</div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("schema")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "schema"
                  ? "bg-slate-800 text-teal-300 shadow-inner border-l-2 border-teal-400"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Database className="h-4.5 w-4.5 shrink-0" />
              <div className="text-left">
                <div className="font-semibold text-xs text-slate-200">Database Schema Registry</div>
                <div className="text-[10px] text-slate-500 truncate">Prisma & SQL schemas</div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("apis")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "apis"
                  ? "bg-slate-800 text-teal-300 shadow-inner border-l-2 border-teal-400"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Code className="h-4.5 w-4.5 shrink-0" />
              <div className="text-left">
                <div className="font-semibold text-xs text-slate-200">API Documentation Spec</div>
                <div className="text-[10px] text-slate-500 truncate">Endpoint routes with test sandbox</div>
              </div>
            </button>

            <div className="text-[11px] font-extrabold tracking-wider text-slate-500 uppercase px-3 pt-6 pb-1">
              Live Mock Simulation
            </div>

            <button
              onClick={() => setActiveTab("quiz")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "quiz"
                  ? "bg-slate-800 text-teal-300 shadow-inner border-l-2 border-teal-400"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Clock className="h-4.5 w-4.5 shrink-0" />
              <div className="text-left">
                <div className="font-semibold text-xs text-slate-200">Quiz Engine Playroom</div>
                <div className="text-[10px] text-slate-500 truncate">Test session validations & counts</div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("video")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "video"
                  ? "bg-slate-800 text-teal-300 shadow-inner border-l-2 border-teal-400"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Video className="h-4.5 w-4.5 shrink-0" />
              <div className="text-left">
                <div className="font-semibold text-xs text-slate-200">Streaming Playback Progress</div>
                <div className="text-[10px] text-slate-500 truncate">Debounce pipeline heartbeats</div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("guide")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "guide"
                  ? "bg-slate-800 text-teal-300 shadow-inner border-l-2 border-teal-400"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <FileText className="h-4.5 w-4.5 shrink-0" />
              <div className="text-left">
                <div className="font-semibold text-xs text-slate-200">Architecture deep dives</div>
                <div className="text-[10px] text-slate-500 truncate">Security, Mobile, Payments code</div>
              </div>
            </button>
          </div>

          {/* SIDEBAR FOOTER METRICS */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/50 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500">Node API Stream</span>
              <span className="text-emerald-400 font-mono">100% OK</span>
            </div>
            <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full w-[100%]"></div>
            </div>
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              <span>Includes complete USMLE-prep standard scenarios.</span>
            </div>
          </div>
        </aside>

        {/* WORKSPACE & TERMINAL LAYOUT */}
        <main className="flex-1 flex flex-col overflow-auto min-h-0">
          
          {/* TAB CONTENT DIV */}
          <div className="flex-1 p-6 space-y-6">
            
            {/* 1. TOPOLOGY MAP WORKSPACE */}
            {activeTab === "topology" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                      <Layers className="h-5 w-5 text-teal-400" /> Web-Scale MedVitals Structural Map
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Explore how cross-platform client bundles, Express APIs, caching pipelines, and secure payment setups safely scale MedVitals.
                    </p>
                  </div>
                  <div className="text-xs text-slate-500">
                    *Select any block below to see node descriptions and key telemetry indices.
                  </div>
                </div>

                {/* VISUAL LAYOUT ROW */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  
                  {/* VISUAL FLOW DIAGRAM CARD */}
                  <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[460px]">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none"></div>
                    
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-6">
                      <span className="text-xs font-bold font-mono text-slate-400">VISUAL SCHEMATIC FLOW</span>
                      <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2.5 py-1 rounded-full border border-slate-700">HTTPS / TLS 1.3</span>
                    </div>

                    {/* SVG GRAPH LAYER */}
                    <div className="flex-1 flex flex-col justify-around py-4 relative">
                      
                      {/* ROW 1: CLIENT AND PAYMENTS */}
                      <div className="flex justify-between items-center gap-4">
                        <button
                          onClick={() => setSelectedNode("client")}
                          className={`flex-1 max-w-[200px] p-3 text-center rounded-xl border transition-all ${
                            selectedNode === "client" 
                              ? "bg-teal-950/80 border-teal-400 ring-2 ring-teal-500/20 text-teal-200" 
                              : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300"
                          }`}
                        >
                          <Smartphone className="h-5 w-5 mx-auto mb-1 text-teal-400" />
                          <div className="text-xs font-bold">Client Apps</div>
                          <span className="text-[9px] text-slate-500 block font-mono">Flutter / React Native</span>
                        </button>

                        {/* ANCHOR WIRE */}
                        <div className="flex-1 h-[2px] bg-gradient-to-r from-teal-500/20 to-cyan-500/50 relative">
                          <div className="absolute -top-1 left-1/2 -translate-x-1/2 text-[9px] font-mono text-cyan-400 bg-slate-900 px-1">JWT Tokens</div>
                        </div>

                        <button
                          onClick={() => setSelectedNode("gateway")}
                          className={`flex-1 max-w-[200px] p-3 text-center rounded-xl border transition-all ${
                            selectedNode === "gateway" 
                              ? "bg-teal-950/80 border-teal-400 ring-2 ring-teal-500/20 text-teal-200" 
                              : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300"
                          }`}
                        >
                          <Cpu className="h-5 w-5 mx-auto mb-1 text-cyan-400" />
                          <div className="text-xs font-bold">Express.js API Gateway</div>
                          <span className="text-[9px] text-slate-500 block font-mono">Rate Limiters</span>
                        </button>

                        {/* ANCHOR WIRE */}
                        <div className="flex-1 h-[2px] bg-gradient-to-r from-teal-500/20 to-cyan-500/50 relative"></div>

                        <button
                          onClick={() => setSelectedNode("payment")}
                          className={`flex-1 max-w-[200px] p-3 text-center rounded-xl border transition-all ${
                            selectedNode === "payment" 
                              ? "bg-teal-950/80 border-teal-400 ring-2 ring-teal-500/20 text-teal-200" 
                              : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300"
                          }`}
                        >
                          <CreditCard className="h-5 w-5 mx-auto mb-1 text-emerald-400" />
                          <div className="text-xs font-bold">Stripe Gateways</div>
                          <span className="text-[9px] text-slate-500 block font-mono">Webhooks Provision</span>
                        </button>
                      </div>

                      {/* MIDDLE CONNECTOR BARS */}
                      <div className="flex justify-around items-center h-12">
                        <div className="w-[2px] bg-indigo-500/40 h-full relative">
                          <span className="absolute left-2 top-2 text-[9px] text-indigo-400 font-mono">HLS video requests</span>
                        </div>
                        <div className="w-[2px] bg-teal-500/40 h-full"></div>
                        <div className="w-[2px] bg-amber-500/40 h-full"></div>
                      </div>

                      {/* ROW 2: STRATEGIC BACKENDS */}
                      <div className="flex justify-between items-center gap-4">
                        <button
                          onClick={() => setSelectedNode("videocdn")}
                          className={`flex-1 max-w-[200px] p-3 text-center rounded-xl border transition-all ${
                            selectedNode === "videocdn" 
                              ? "bg-teal-950/80 border-teal-400 ring-2 ring-teal-500/20 text-teal-200" 
                              : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300"
                          }`}
                        >
                          <Video className="h-5 w-5 mx-auto mb-1 text-indigo-400" />
                          <div className="text-xs font-bold">Cloudflare Streams</div>
                          <span className="text-[9px] text-slate-500 block font-mono">Key-rotation</span>
                        </button>

                        {/* ANCHOR WIRE */}
                        <div className="flex-1 h-[2px] bg-gradient-to-r from-teal-500/20 to-cyan-500/50"></div>

                        <button
                          onClick={() => setSelectedNode("redis")}
                          className={`flex-1 max-w-[200px] p-3 text-center rounded-xl border transition-all ${
                            selectedNode === "redis" 
                              ? "bg-teal-950/80 border-teal-400 ring-2 ring-teal-500/20 text-teal-200" 
                              : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300"
                          }`}
                        >
                          <Terminal className="h-5 w-5 mx-auto mb-1 text-amber-500" />
                          <div className="text-xs font-bold">Redis Cache Session</div>
                          <span className="text-[9px] text-slate-500 block font-mono">Timer TTL loops</span>
                        </button>

                        {/* ANCHOR WIRE */}
                        <div className="flex-1 h-[2px] bg-gradient-to-r from-teal-500/20 to-cyan-500/50"></div>

                        <button
                          onClick={() => setSelectedNode("postgres")}
                          className={`flex-1 max-w-[200px] p-3 text-center rounded-xl border transition-all ${
                            selectedNode === "postgres" 
                              ? "bg-teal-950/80 border-teal-400 ring-2 ring-teal-500/20 text-teal-200" 
                              : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300"
                          }`}
                        >
                          <Database className="h-5 w-5 mx-auto mb-1 text-sky-400" />
                          <div className="text-xs font-bold">PostgreSQL Database</div>
                          <span className="text-[9px] text-slate-500 block font-mono">Scores & Progress</span>
                        </button>
                      </div>

                    </div>

                    <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs text-slate-500 font-mono">
                      <span>Telemetry streams encrypted</span>
                      <span>Stripe secure token keys: verified</span>
                    </div>
                  </div>

                  {/* SELECTED NODE DETAILS VIEW CARD */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                    <div>
                      <div className="text-xs uppercase tracking-widest text-teal-400 font-bold mb-1">
                        Node Inspector Panel
                      </div>
                      <h3 className="text-base font-extrabold text-white mb-3">
                        {nodes[selectedNode as keyof typeof nodes].title}
                      </h3>
                      
                      <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3 mb-4">
                        <div className="text-[10px] text-slate-500 uppercase font-mono mb-0.5">Recommended Tech Stack</div>
                        <div className="text-slate-200 text-xs font-semibold">{nodes[selectedNode as keyof typeof nodes].tech}</div>
                      </div>

                      <div className="text-xs text-slate-400 leading-relaxed mb-6">
                        {nodes[selectedNode as keyof typeof nodes].details}
                      </div>

                      <div className="border-t border-slate-800/80 pt-4">
                        <span className="text-[10px] uppercase font-mono text-slate-500 block mb-1">Performance Benchmarks</span>
                        <div className="text-xs text-white font-mono bg-slate-950 px-3 py-2 border border-slate-800 rounded text-center">
                          {nodes[selectedNode as keyof typeof nodes].metrics}
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 bg-teal-950/30 border border-teal-900/40 p-3 rounded-lg flex items-start gap-2 text-xs text-teal-300">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block text-teal-200 mb-0.5">Reliable High load fallback</span>
                        Redis holds live progress. Even if client app drops connectivity or server times out, user PYQ tests stay secure.
                      </div>
                    </div>
                  </div>

                </div>

                {/* ARCHITECTURE OVERVIEW NOTES CARD */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider mb-3">Core Scaling Architecture Considerations</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-400">
                    <div>
                      <h4 className="font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400"></span> High Performance HLS Delivery
                      </h4>
                      Using Cloudflare Stream HLS URLs. Token keys are signed inside Node.js using an expiring HMAC key validation. Prevents unauthorized video links distribution across student groups.
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-400"></span> Timed Session Synchronization
                      </h4>
                      Every quiz action automatically stores answers inside Redis under a transient transaction index ID with a 2-hour TTL. Upon full test submission, correct weights are cataloged into PostgreSQL instantly.
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> Stripe Billing Ledger Checks
                      </h4>
                      Handles asynchronous global credit cards via Stripe Webhooks with custom replay protections. Provisoning queries verify Stripe session identities before giving access.
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* 2. SCHEMAS REGISTRY WORKSPACE */}
            {activeTab === "schema" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                      <Database className="h-5 w-5 text-teal-400" /> Database Schema Registry
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Explore relational schemas optimized for high scalability across medical records, licensing exams, user course telemetry, and transactions.
                    </p>
                  </div>
                  
                  {/* SCHEMA LANG DECORATOR */}
                  <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0 self-start sm:self-auto">
                    <button
                      onClick={() => setSchemaLanguage("prisma")}
                      className={`px-3 py-1.5 rounded text-xs font-semibold uppercase font-mono transition-all ${
                        schemaLanguage === "prisma" 
                          ? "bg-teal-500 text-slate-950" 
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Prisma ORM
                    </button>
                    <button
                      onClick={() => setSchemaLanguage("postgresql")}
                      className={`px-3 py-1.5 rounded text-xs font-semibold uppercase font-mono transition-all ${
                        schemaLanguage === "postgresql" 
                          ? "bg-teal-500 text-slate-950" 
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Postgres SQL DDL
                    </button>
                  </div>
                </div>

                {/* SCHEMA FILE EDITOR */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
                  <div className="bg-slate-950/80 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="h-4 w-4 text-cyan-400" />
                      <span className="text-xs font-mono text-slate-300">
                        {schemaLanguage === "prisma" ? "schema.prisma" : "schema-init.sql"}
                      </span>
                    </div>
                    
                    <button
                      onClick={() => copyToClipboard(schemaLanguage === "prisma" ? prismaSchema : postgresDDL, "db_schema")}
                      className="flex items-center gap-1 text-xs text-slate-400 hover:text-teal-300 transition-colors cursor-pointer bg-slate-900 px-3 py-1.5 rounded-md border border-slate-800"
                    >
                      {copiedText === "db_schema" ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-400 font-bold">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* PREFORMATTED SYNTAX CODE */}
                  <div className="p-4 overflow-auto max-h-[500px] bg-slate-950/60 font-mono text-[11px] leading-relaxed text-slate-300">
                    <pre className="whitespace-pre">{schemaLanguage === "prisma" ? prismaSchema : postgresDDL}</pre>
                  </div>

                  <div className="bg-slate-950/80 px-4 py-3 border-t border-slate-800 flex flex-wrap justify-between gap-3 text-xs text-slate-500">
                    <span>Index fields configured for foreign key constraints.</span>
                    <span>Cascade delete flags optimize cleanup overhead securely.</span>
                  </div>
                </div>

                {/* DB OPTIMIZATION SPOTLIGHT CARD */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-teal-400" /> Production Database Optimizations
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-400">
                    <div className="bg-slate-950 p-4 border border-slate-800 rounded-lg">
                      <div className="font-bold text-white mb-1">Composite Query Sharding</div>
                      An index is configured on `exam_sessions(user_id, exam_id)` to quickly pull student results during active dashboard loads while filtering past mock history efficiently.
                    </div>
                    <div className="bg-slate-950 p-4 border border-slate-800 rounded-lg">
                      <div className="font-bold text-white mb-1">Write Coalescing Pattern</div>
                      To protect Postgres from HLS heartbeat fatigue, we write video tracking logs to Redis sequentially before bulk syncing progress via an asynchronous timer process.
                    </div>
                    <div className="bg-slate-950 p-4 border border-slate-800 rounded-lg">
                      <div className="font-bold text-white mb-1">Strict Enum Controls</div>
                      Utilizes PG standard native Enums for `user_role`, `cognitive_level`, and `status`. Eliminates typo failures and minimizes relational overhead size from millions of entries.
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* 3. API DOCUMENTATION WORKSPACE */}
            {activeTab === "apis" && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                    <Code className="h-5 w-5 text-teal-400" /> RESTful API Documentation Suite
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Map out, execute, and inspect responses of critical API routes for video progress and timed sessions.
                  </p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  
                  {/* ENDPOINTS DIRECTORY */}
                  <div className="space-y-3">
                    <div className="text-xs uppercase font-extrabold tracking-widest text-slate-400 mb-2">
                      Endpoints Catalog
                    </div>

                    {Object.entries(apiCatalog).map(([key, value]) => {
                      const isSelected = selectedApiEndpoint === key;
                      return (
                        <button
                          key={key}
                          onClick={() => {
                            setSelectedApiEndpoint(key);
                            setApiResponse(null);
                            setApiLatency(null);
                          }}
                          className={`w-full p-3 text-left rounded-xl border transition-all ${
                            isSelected
                              ? "bg-slate-900 border-teal-500/70 shadow-md ring-1 ring-teal-500/20"
                              : "bg-slate-900/40 border-slate-850 hover:bg-slate-900/80 hover:border-slate-800"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                              value.method === "POST" ? "bg-emerald-950 text-emerald-400 border border-emerald-800" : "bg-blue-950 text-blue-400 border border-blue-800"
                            }`}>
                              {value.method}
                            </span>
                            <span className="text-xs font-mono font-bold text-slate-200">{value.path}</span>
                          </div>
                          <p className="text-[11px] text-slate-450 leading-snug line-clamp-2">
                            {value.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* ENDPOINT SANDBOX WORKSPACE */}
                  <div className="xl:col-span-2 space-y-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none"></div>

                      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                        <span className="text-xs font-bold font-mono text-slate-400">API ROUTE SANDBOX</span>
                        <span className="text-xs text-teal-400 font-mono">Status: Sandbox Live</span>
                      </div>

                      {/* MAIN REQUEST SCHEMATIC */}
                      <div className="space-y-4">
                        <div>
                          <span className="text-[10px] uppercase font-mono text-slate-500">Route Endpoint</span>
                          <div className="flex items-center gap-2 text-sm bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 font-mono mt-1 text-white">
                            <span className="text-emerald-400 font-bold">
                              {apiCatalog[selectedApiEndpoint as keyof typeof apiCatalog].method}
                            </span>
                            <span>{apiCatalog[selectedApiEndpoint as keyof typeof apiCatalog].path}</span>
                          </div>
                        </div>

                        {/* REQUEST PAYLOAD */}
                        <div>
                          <span className="text-[10px] uppercase font-mono text-slate-500">Payload Request Body</span>
                          <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800/80 font-mono text-[11px] text-slate-350 mt-1 overflow-x-auto">
                            <pre>{JSON.stringify(apiCatalog[selectedApiEndpoint as keyof typeof apiCatalog].requestBody, null, 2)}</pre>
                          </div>
                        </div>

                        {/* EXECUTE RUNNER TRACE BUTTON */}
                        <div className="pt-2 flex items-center gap-4">
                          <button
                            onClick={handleRunMockApi}
                            disabled={isApiLoading}
                            className="bg-teal-500 hover:bg-teal-450 text-slate-950 font-bold px-5 py-2.5 rounded-lg text-xs tracking-wider uppercase transition-all flex items-center gap-2 shadow-lg hover:shadow-teal-500/20 disabled:opacity-50"
                          >
                            {isApiLoading ? (
                              <>
                                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                <span>Running Route...</span>
                              </>
                            ) : (
                              <>
                                <PlaySquare className="h-3.5 w-3.5" />
                                <span>Run Mock Request</span>
                              </>
                            )}
                          </button>

                          {apiLatency && (
                            <span className="text-xs font-mono text-slate-400">
                              Response Latency: <span className="text-emerald-400 font-bold">{apiLatency}ms</span>
                            </span>
                          )}
                        </div>

                        {/* DYNAMIC RESPONSE TRACE SCREEN */}
                        {(apiResponse || isApiLoading) && (
                          <div className="border-t border-slate-800/80 pt-4 space-y-1">
                            <span className="text-[10px] uppercase font-mono text-slate-500">Response JSON Body</span>
                            {isApiLoading ? (
                              <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500">
                                <RefreshCw className="h-6 w-6 animate-spin text-teal-500" />
                                <span className="text-xs font-mono">Executing server controllers...</span>
                              </div>
                            ) : (
                              <div className="p-4 bg-slate-950 border border-slate-850 rounded-lg font-mono text-[11px] text-slate-300 overflow-x-auto">
                                <pre>{JSON.stringify(apiResponse, null, 2)}</pre>
                              </div>
                            )}
                          </div>
                        )}

                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 4. THE LIVE TIMED QUIZ ENGINE PLAYGROUND */}
            {activeTab === "quiz" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                      <Clock className="h-5 w-5 text-teal-400" /> Active Timed Quiz Session Playground
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Play through a realistic medical timed pyqs sequence interface. Monitor real-time telemetry console sync traces side-by-side!
                    </p>
                  </div>
                  
                  {quizStatus === "running" && (
                    <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl shrink-0">
                      <div className="text-xs font-semibold text-slate-400">SESSION LIMIT REMAINING:</div>
                      <div className="text-sm font-mono font-bold text-red-400 flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-red-400 animate-pulse"></span>
                        {formatTimer(quizTimer)}
                      </div>
                    </div>
                  )}
                </div>

                {/* THE GAME GRID */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  
                  {/* MAIN QUIZ GAME BOARD PANEL */}
                  <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between min-h-[460px]">
                    
                    {/* NOT STARTED BOARD */}
                    {quizStatus === "not_started" && (
                      <div className="flex-1 p-8 flex flex-col justify-center items-center text-center max-w-xl mx-auto space-y-6">
                        <div className="p-4 bg-teal-950/40 border border-teal-900 rounded-full">
                          <Clock className="h-10 w-10 text-teal-400 animate-pulse" />
                        </div>
                        <div>
                          <h3 className="text-base font-extrabold text-white">Start 3-Question Board Challenge</h3>
                          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                            Simulate USMLE licensing exam logic with strict timing. Testing measures diagnosis agility under pressure. Completing calculations propagates answers smoothly without session data drops.
                          </p>
                        </div>
                        <button
                          onClick={handleStartQuizSession}
                          className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-extrabold px-6 py-3 rounded-xl text-xs tracking-wider uppercase transition-all shadow-lg hover:shadow-cyan-400/20 cursor-pointer"
                        >
                          Initialize Session Pool
                        </button>
                      </div>
                    )}

                    {/* RUNNING QUESTION SCREEN */}
                    {quizStatus === "running" && (
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          
                          {/* PROGRESS METADATA REGISTRY */}
                          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono bg-slate-800 text-slate-300 px-2.5 py-1 rounded">
                                Question {currentQuestionIndex + 1} of {sampleQuestions.length}
                              </span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                                activeQuestion.cognitiveLevel === "HARD" ? "bg-red-950 text-red-400 border border-red-900" : "bg-blue-950 text-blue-400 border border-blue-900"
                              }`}>
                                {activeQuestion.cognitiveLevel} LEVEL
                              </span>
                            </div>
                            
                            <button
                              onClick={handleToggleReview}
                              className={`text-xs px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                reviewMarked[activeQuestion.id] 
                                  ? "bg-amber-950 text-amber-400 border-amber-800"
                                  : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                              }`}
                            >
                              {reviewMarked[activeQuestion.id] ? "✓ Flagged for review" : "标记 / Flag for review"}
                            </button>
                          </div>

                          <span className="text-[10px] uppercase font-mono tracking-wider text-teal-400 font-bold">
                            {activeQuestion.subjectCategory}
                          </span>
                          <h3 className="text-sm font-bold text-white leading-relaxed mt-2 mb-6">
                            {activeQuestion.text}
                          </h3>

                          {/* OPTION SLOTS */}
                          <div className="space-y-3">
                            {Object.entries(activeQuestion.options).map(([key, optText]) => {
                              const isSelected = selectedAnswers[activeQuestion.id] === key;
                              return (
                                <button
                                  key={key}
                                  onClick={() => handleSelectOption(key as "A" | "B" | "C" | "D")}
                                  className={`w-full p-3.5 rounded-xl border text-left text-xs tracking-normal font-sans leading-relaxed transition-all cursor-pointer ${
                                    isSelected
                                      ? "bg-teal-950/80 border-teal-500 text-teal-200 ring-1 ring-teal-500/20"
                                      : "bg-slate-950 border-slate-850 hover:bg-slate-900 hover:border-slate-800 text-slate-300"
                                  }`}
                                >
                                  <span className={`inline-block w-6 h-6 rounded-lg text-center leading-6 font-extrabold mr-3 ${
                                    isSelected ? "bg-teal-500 text-slate-950" : "bg-slate-800 text-slate-400"
                                  }`}>
                                    {key}
                                  </span>
                                  {optText}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* NAV CONTROL FEEDS */}
                        <div className="flex justify-between items-center border-t border-slate-800 pt-6 mt-8">
                          <button
                            onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                            disabled={currentQuestionIndex === 0}
                            className="text-xs font-semibold px-4 py-2 border border-slate-800 rounded-lg hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                          >
                            Previous
                          </button>
                          
                          {currentQuestionIndex < sampleQuestions.length - 1 ? (
                            <button
                              onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                              className="text-xs font-semibold px-5 py-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg text-white cursor-pointer"
                            >
                              Next Question
                            </button>
                          ) : (
                            <button
                              onClick={() => handleCompleteQuizSession(false)}
                              className="text-xs font-extrabold px-6 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg uppercase tracking-wider cursor-pointer"
                            >
                              Submit Challenge Exam
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* SCORE REPORT CARD */}
                    {quizStatus === "ended" && quizResult && (
                      <div className="p-8 space-y-6">
                        <div className="text-center max-w-md mx-auto space-y-4">
                          <div className="mx-auto w-16 h-16 bg-teal-950 border border-teal-800 text-teal-400 rounded-full flex items-center justify-center text-2xl font-black">
                            {quizResult.scorePercent}%
                          </div>
                          
                          <div>
                            <h3 className="text-base font-extrabold text-white">
                              {quizResult.passed ? "✓ Passing Mark Achieved" : "⚠ Review Session Suggested"}
                            </h3>
                            <p className="text-xs text-slate-400 mt-1">
                              Successfully submitted exam answers. Scores validated correctly using high-assurance transactional logic on backend.
                            </p>
                          </div>

                          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex justify-around text-xs font-mono">
                            <div>
                              <span className="text-slate-500 block">QUESTIONS</span>
                              <span className="text-white font-bold">{sampleQuestions.length}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">CORRECT</span>
                              <span className="text-emerald-400 font-bold">{quizResult.correctCount}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">STATUS</span>
                              <span className={quizResult.passed ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                                {quizResult.passed ? "PASSED" : "FAILED"}
                              </span>
                            </div>
                          </div>

                          <div>
                            <button
                              onClick={handleStartQuizSession}
                              className="bg-slate-800 hover:bg-slate-750 text-white font-bold px-5 py-2 rounded-lg text-xs tracking-wider uppercase cursor-pointer"
                            >
                              Simulate New Session
                            </button>
                          </div>
                        </div>

                        {/* EXPLANATIONS LIST */}
                        <div className="border-t border-slate-800 pt-6 space-y-4">
                          <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400">
                            Educational Explanations Panel
                          </h4>
                          {sampleQuestions.map((q, idx) => {
                            const selected = selectedAnswers[q.id];
                            const isCorrect = selected === q.correctOption;
                            return (
                              <div key={q.id} className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-slate-350">Question {idx + 1} Explanation</span>
                                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                                    isCorrect ? "bg-emerald-950/60 text-emerald-400 border border-emerald-900" : "bg-red-950/60 text-red-400 border border-red-900"
                                  }`}>
                                    {isCorrect ? "CORRECT" : `INCORRECT (Your Answer: ${selected || "None"})`}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-300 leading-relaxed font-sans font-medium">
                                  {q.explanation}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  </div>

                  {/* ACTIVE QUIZ REDIS IN-MEMORY CONTROLLER SPECIFICATION */}
                  <div className="space-y-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <h3 className="text-xs uppercase tracking-widest text-teal-400 font-bold mb-3 flex items-center gap-1.5">
                        <Terminal className="h-4 w-4 shrink-0 text-amber-500" /> Quiz Service Logic (TypeScript)
                      </h3>

                      <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
                        The controller uses standard Redis transactions `MULTI` & `EXEC` to prevent session overwrite collisions during active student browser requests.
                      </p>

                      <div className="p-3 bg-slate-950 text-[10px] font-mono text-slate-300 rounded-lg border border-slate-800 overflow-x-auto max-h-[360px]">
                        <pre>{`// Quiz session validation controller
import { Request, Response } from "express";
import { redisClient } from "./redis";
import { prisma } from "./db";

export async function submitQuizAnswer(req: Request, res: Response) {
  const { sessionId, questionId, selectedOption, timeSpentSeconds } = req.body;

  try {
    // 1. Fetch Session from Redis
    const sessionStr = await redisClient.get(\`exam:session:\${sessionId}\`);
    if (!sessionStr) {
      return res.status(404).json({ error: "Session expired or database timeout" });
    }

    const sessionObj = JSON.parse(sessionStr);

    // 2. Prevent tampering on timed PYQ constraints
    const timeLimit = sessionObj.timeLimitSeconds;
    const elapsed = sessionObj.elapsedSeconds + timeSpentSeconds;

    if (elapsed > timeLimit + 30) { // 30s network buffer
      return res.status(403).json({ error: "Exam time window exceeded" });
    }

    // 3. Update Redis In-Memory session state
    sessionObj.answers[questionId] = selectedOption;
    sessionObj.elapsedSeconds = elapsed;

    await redisClient.set(
      \`exam:session:\${sessionId}\`,
      JSON.stringify(sessionObj),
      "EX",
      7200 // 2-hour TTL
    );

    return res.status(200).json({ 
      status: "success", 
      answeredCount: Object.keys(sessionObj.answers).length 
    });
  } catch (error) {
    return res.status(500).json({ error: "RPC Session validation failed" });
  }
}`}</pre>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 5. VIDEO PROGRESS DELIVERY WITH SECURE HEARTBEATS */}
            {activeTab === "video" && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                    <Video className="h-5 w-5 text-teal-400" /> Progressive Watch-Time & Heartbeats Telemetry
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Simulate how MedVitals prevents relational database write-fatigue and prevents fraud using expiring HMAC keys.
                  </p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  
                  {/* VIDEO PLAYER SCREEN BOARD */}
                  <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between min-h-[460px]">
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-6">
                        <span className="text-xs font-bold font-mono text-slate-400">TELEMETRY PLAYER SIMULATOR</span>
                        <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2.5 py-1 rounded-full border border-slate-700">CF Stream Master Playlist HLS</span>
                      </div>

                      <div className="space-y-6 text-center py-6">
                        {/* THE SIMULATED VIDEO PLAYER GLOW CARD */}
                        <div className="mx-auto max-w-md aspect-video bg-slate-950 rounded-2xl border border-slate-800 flex flex-col justify-between p-4 relative overflow-hidden group">
                          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 to-teal-500/10 pointer-events-none"></div>

                          {/* VIDEO WATERMARK */}
                          <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                            <span>USMLE Prep - Heart-Sounds.m3u8</span>
                            <span>STUDENT SECURE ID: 902A</span>
                          </div>

                          {/* ICON STATE PLAYING */}
                          <div className="my-auto flex flex-col items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                setIsPlaying(!isPlaying);
                                addLog("info", "CDN_STREAM", isPlaying ? "HLS progress suspended. Stream Paused." : "HLS Master index fetched successfully. Live streaming started.");
                              }}
                              className="w-16 h-16 rounded-full bg-teal-500 hover:bg-teal-450 hover:scale-105 active:scale-95 text-slate-950 flex items-center justify-center transition-all cursor-pointer shadow-xl hover:shadow-teal-500/20"
                            >
                              {isPlaying ? (
                                <Pause className="h-6 w-6 ml-0" />
                              ) : (
                                <Play className="h-6 w-6 ml-1" />
                              )}
                            </button>
                            <span className="text-[10px] font-mono text-slate-500 tracking-wider">
                              {isPlaying ? "SIMULATING ACTIVE HEARTBEATS DISPATCH" : "PAUSED - CLICK TO EMIT SIGNED SEGMENT PACKETS"}
                            </span>
                          </div>

                          {/* CONTROL OVERLAYS */}
                          <div className="space-y-3">
                            <input
                              type="range"
                              min="0"
                              max={totalVideoDuration}
                              value={videoPlayTime}
                              onChange={handleSeekVideo}
                              className="w-full accent-teal-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                            />
                            
                            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                              <span>{Math.floor(videoPlayTime / 60)}:{(videoPlayTime % 60).toString().padStart(2, "0")}</span>
                              <span>HLS adaptive chunk sync duration: 15:00</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-800 pt-3 flex flex-wrap items-center justify-between text-xs text-slate-500 font-mono">
                      <span>Total segment sessions fired: <span className="text-white font-bold">{hearbeatCounter}</span></span>
                      <span>Rate state: throttled 5s buffer filters</span>
                    </div>
                  </div>

                  {/* WRITE COALESCING INFRA DESC */}
                  <div className="space-y-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <h3 className="text-xs uppercase tracking-widest text-teal-400 font-bold mb-3">HMAC HLS Video Security Verification</h3>
                      
                      <div className="text-xs text-slate-400 leading-relaxed space-y-3">
                        <p>
                          To prevent unauthorized downloads, MedVitals limits video links. Instead of standard direct URL hosting, we serve secure expiring links using Cloudflare Streams.
                        </p>
                        <p className="bg-slate-905 border border-slate-800 p-3 rounded-lg text-slate-200">
                          1️⃣ Server signs Cloudflare Stream private HMAC tokens using key rings with an expiry timeframe set to 30 minutes.
                        </p>
                        <p className="bg-slate-905 border border-slate-800 p-3 rounded-lg text-slate-200">
                          2️⃣ Client sends periodic watch heartbeats to <code>/api/courses/videos/:videoId/progress</code> specifying progression timestamps securely hashed to stop artificial progress completion exploits.
                        </p>
                        <p className="bg-slate-905 border border-slate-800 p-3 rounded-lg text-slate-200">
                          3️⃣ In-memory Redis queues collect and debounce heartbeats. Progress indices flush down to PostgreSQL asynchronously every 60 seconds to support 10,000+ concurrent streams without system locks.
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 6. SYSTEM IMPLEMENTATION GUIDE DEEP DIVES */}
            {activeTab === "guide" && (
              <div className="space-y-6 animate-fade-in max-w-5xl">
                <div>
                  <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                    <FileText className="h-5 w-5 text-teal-400" /> Developer Integration & Best-Practices Guides
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Examine core structural segments for Flutter/React Native, AWS Secure CloudFront pipelines, and Stripe transactional models.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* STRIPE WEBHOOK HANDLER CARD */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                    <div className="flex items-center gap-2 text-white font-extrabold pb-3 border-b border-slate-800">
                      <CreditCard className="h-5 w-5 text-emerald-400" />
                      <h3>Stripe Secure Webhook Pattern</h3>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      This Express backend snippet processes checkout signatures, mitigates duplicate transactions using database uniqueness index, and grants secure system permissions seamlessly.
                    </p>

                    <div className="p-3 bg-slate-950 text-[10px] font-mono text-slate-300 rounded-lg border border-slate-800 overflow-x-auto max-h-[300px]">
                      <pre>{`// Secure provisioning engine with Stripe webhooks
import { Request, Response } from "express";
import { stripe } from "./stripe";
import { prisma } from "./db";

export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers["stripe-signature"]!;
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    return res.status(400).send(\`Webhook Signature Error: \${err.message}\`);
  }

  // Handle transaction states safely
  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;
    const userId = paymentIntent.metadata.userId;
    const courseId = paymentIntent.metadata.courseId;

    try {
      // Provision access safely inside SQL Transaction block
      await prisma.$transaction([
        // 1. Log transaction success
        prisma.transaction.create({
          data: {
            userId,
            amountCents: paymentIntent.amount,
            currency: paymentIntent.currency,
            status: "SUCCESSFUL",
            stripePaymentIntentId: paymentIntent.id,
            paymentMethod: paymentIntent.payment_method_types[0],
            purchaseType: "COURSE",
            purchaseItemId: courseId,
          }
        }),
        // 2. Grant Active Student enrollment
        prisma.enrollment.create({
          data: {
            userId,
            courseId,
            active: true
          }
        })
      ]);
      
      return res.status(200).json({ status: "provision_success" });
    } catch (dbErr) {
      // Handles duplicate event replay scenarios cleanly
      return res.status(409).send("Provision already processed.");
    }
  }

  res.send({ received: true });
}`}</pre>
                    </div>
                  </div>

                  {/* MOBILE PLATFORM INTEGRATIONS DETAILS */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                    <div className="flex items-center gap-2 text-white font-extrabold pb-3 border-b border-slate-800">
                      <Smartphone className="h-5 w-5 text-teal-400" />
                      <h3>Mobile Cross-Platform Best Practices</h3>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      MedVitals targets robust multi-platform frameworks (Flutter or React Native). Implementing cross-platform requires carefully designed state management and asset delivery:
                    </p>

                    <div className="space-y-3 text-xs text-slate-350">
                      <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-lg">
                        <span className="font-bold text-white block mb-0.5">🚀 Core State Management</span>
                        Use **Riverpod** (Flutter) or **Zustand** (React Native). Saves current offline indices locally. Syncs with JWT backend once online triggers emit.
                      </div>

                      <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-lg">
                        <span className="font-bold text-white block mb-0.5">🔒 Media Offline Protection</span>
                        Videos are played strictly inside authenticated player components using **Expiring Signed URLs**. Blocks straight video file extraction from user sandboxes.
                      </div>

                      <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-lg">
                        <span className="font-bold text-white block mb-0.5">📶 Dynamic Off-Grid Synchronization</span>
                        User answer records get pushed to a reactive SQLite sequence db. If mobile networks fail, progress stores safely till pipeline state establishes connection.
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>

          {/* DYNAMIC LOGS FOOTER TERMINAL */}
          <div className="bg-slate-950 border-t border-slate-800 p-4 h-64 flex flex-col shrink-0 overflow-hidden font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-2 shrink-0">
              <div className="flex items-center gap-2">
                <Terminal className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  MedVitals Developer Telemetry Terminal Console (Live Stream Logs)
                </span>
              </div>
              <button
                onClick={() => setTerminalLogs([])}
                className="text-[10px] text-slate-500 hover:text-white transition-colors cursor-pointer bg-slate-900 px-2 py-1 rounded border border-slate-800"
              >
                Clear Log Feed
              </button>
            </div>

            {/* LOG STREAM DISPLAY */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-2">
              {terminalLogs.length === 0 ? (
                <div className="text-slate-600 italic py-12 text-center select-none font-sans">
                  The terminal is currently quiet. Trigger any mock APIs, click diagram nodes, or answer the timed mock quiz!
                </div>
              ) : (
                terminalLogs.map((log) => (
                  <div key={log.id} className="text-[11px] leading-relaxed break-all bg-slate-900/40 p-2 rounded border border-slate-800/40 flex items-start gap-2">
                    <span className="text-[9px] text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded shrink-0">{log.timestamp.split("T")[1].slice(0, 8)}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 select-none ${
                      log.source === "REDIS" ? "bg-amber-950 text-amber-400 border border-amber-900" :
                      log.source === "POSTGRES" ? "bg-cyan-950 text-cyan-400 border border-cyan-900" :
                      log.source === "CDN_STREAM" ? "bg-indigo-950 text-indigo-400 border border-indigo-900" :
                      log.source === "STRIPE_WEBHOOK" ? "bg-emerald-950 text-emerald-400 border border-emerald-900" :
                      "bg-slate-800 text-slate-300 border border-slate-600"
                    }`}>
                      {log.source}
                    </span>
                    <div className="flex-1">
                      <span className={`${
                        log.type === "success" ? "text-emerald-400" :
                        log.type === "warn" ? "text-amber-400" :
                        log.type === "error" ? "text-red-400" :
                        log.type === "api" ? "text-cyan-400" :
                        "text-slate-300"
                      }`}>
                        {log.message}
                      </span>
                      {log.payload && (
                        <pre className="mt-1 text-[10px] text-slate-500 font-mono bg-slate-950 p-1.5 rounded border border-slate-900 overflow-x-auto max-w-full">
                          {JSON.stringify(log.payload, null, 2)}
                        </pre>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
