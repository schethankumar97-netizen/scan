# ScamSense AI — Intelligent Multimodal Scam & Fraud Detection Chatbot

**Tagline:** *Think Before You Trust.*

ScamSense AI is a full-stack cybersecurity web application designed for college students and everyday users to analyze suspicious messages, screenshots, documents (PDF, DOCX, EML, XLSX, TXT), URLs, job/internship offers, and QR codes using machine learning, optical character recognition (OCR), structural URL heuristics, and explainable risk scoring—without relying on paid commercial LLM APIs.

---

## 1. Abstract

Online fraud targeting students and citizens—including fake internship offers, KYC suspension phishing, malicious QR payment traps, and impersonation scams—relies on social engineering and deceptive formatting. ScamSense AI provides a unified multimodal inspection platform combining a trained TF-IDF + Logistic Regression text classifier, Tesseract OCR image extraction, PDF/DOCX/EML/XLSX document parsing, structural URL typosquatting detection, QR payload decoding, and a context-aware conversational assistant backed by SQLite persistence and downloadable PDF security reports.

---

## 2. Problem Statement & Objectives

### Problem Statement
Everyday users frequently receive suspicious SMS alerts, WhatsApp forwards, internship offers, and payment QR codes across multiple file formats, but lack an accessible tool that explains *why* content is risky, extracts verifiable indicators without opening dangerous links, and avoids overstating certainty.

### Existing System Limitations
- Basic keyword blocklists produce high false-positive rates on legitimate bank OTP advisories.
- Standalone URL checkers ignore document attachments, screenshots, and QR payment traps.
- Many AI wrappers rely on paid external APIs and send sensitive user text to third parties.

### Objectives
1. Detect scam patterns across text, images, documents, URLs, job offers, and QR codes locally.
2. Provide calibrated, evidence-backed risk assessments (`LOW RISK`, `MEDIUM RISK`, `HIGH RISK`, `INCONCLUSIVE`) with explicit limitations.
3. Maintain persistent user-isolated analysis history and conversational follow-up context in SQLite.
4. Generate structured, downloadable PDF security reports with privacy masking.

---

## 3. System Architecture & Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js + Express (`server.ts`, `/backend/*`)
- **Database:** SQLite via `better-sqlite3` (`users`, `sessions`, `analyses`, `analysis_evidence`, `uploaded_files`, `conversations`, `messages`)
- **Machine Learning & NLP:** Custom TF-IDF (Unigrams + Bigrams) + L2-regularized Logistic Regression (`/ml_models/tfidf_logreg.ts`) with stratified train/test split and live evaluation metrics
- **Multimodal Processing:**
  - `tesseract.js` + `jimp` for image preprocessing and OCR
  - `pdf-parse` for page-wise PDF extraction, metadata reading, and scanned PDF OCR fallback
  - `mammoth` for DOCX, `mailparser` for EML headers/body, `xlsx` for static spreadsheet inspection
  - `jsqr` for safe QR code decoding (URLs and `upi://pay` payment URIs)
  - `pdfkit` for downloadable PDF report export

---

## 4. Application Modules

1. **Dashboard:** Live workspace scan statistics, risk counts, scan type distribution, and recent history.
2. **AI Chatbot:** Conversational assistant with persistent history, file attachment support, follow-up Q&A on active reports, and English/Hindi/Kannada summary support.
3. **Scan Message:** Dedicated classifier & rule analyzer for SMS, Email, WhatsApp, and social/marketplace texts.
4. **Image Scanner:** Validates image headers, enhances contrast with Jimp, extracts text via Tesseract OCR, and detects embedded QR codes.
5. **Document Scanner:** Safely extracts page-wise text and metadata from PDF, DOCX, EML, XLSX, and TXT without executing macros or scripts.
6. **URL Scanner:** Checks HTTPS, IP-literal hosts, URL shorteners, Punycode (`xn--`), `@` obfuscation, Levenshtein brand typosquatting, and optional URLhaus threat lookup with SSRF safeguards.
7. **Job Offer Checker:** Detects upfront registration fees, security deposits, no-interview claims, and free webmail HR domains.
8. **QR Code Scanner:** Decodes QR payloads and distinguishes outgoing UPI payment requests from informational links.
9. **Analysis History:** Filterable and searchable history with individual deletion, bulk purge, and PDF export.
10. **Security Awareness:** Threat field guide and incident-reporting guidance.
11. **Settings & Model Metrics:** Account registration/sign-in, data retention policy, and live ML evaluation metrics (`Accuracy`, `Precision`, `Recall`, `F1-Score`, `FPR`, and Confusion Matrix).

---

## 5. Privacy & Security Safeguards

- Password hashing using `crypto.scryptSync` with per-user random salts and constant-time verification (`crypto.timingSafeEqual`).
- Per-user data isolation on all analyses, reports, and conversations (`403 Forbidden` on cross-user access).
- Automatic masking of payment card digits, 12-digit ID numbers, and explicit OTP/PIN literals in stored reports.
- Magic-byte + extension validation, `10 MB` upload cap, in-memory processing, and SSRF protection blocking private/loopback IP ranges.

---

## 6. Local Setup & Commands

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (optional)
cp .env.example .env

# 3. Run typecheck and build
npm run lint
npm run build

# 4. Run automated end-to-end test suite (19 tests)
npm test

# 5. Start full-stack server on port 3000
npm run dev
```

---

## 7. Testing Methodology

The automated test suite (`tests/scamsense.test.ts`) validates ML training/evaluation without data leakage, genuine vs. phishing SMS, fake vs. legitimate job offers, suspicious vs. legitimate URLs, blank image `INCONCLUSIVE` handling, text-based and blank PDFs, DOCX extraction, QR payload parsing, unsupported/corrupted/empty/oversized file rejections, conversational follow-up Q&A, PDF report generation, and cross-user authorization enforcement (`403`).

---

## 8. Limitations & Future Scope

- OCR extracts visible text only and cannot verify pixel-level image tampering or Photoshop edits.
- Document parsing cannot independently verify company registration or digital signature certificates without external registry APIs.
- Future enhancements include optional local vision-language models (via Ollama), larger benchmark phishing datasets (such as UCI SMS Spam Collection), and browser extension integration.
