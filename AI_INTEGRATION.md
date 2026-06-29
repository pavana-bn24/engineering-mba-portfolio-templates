# Future AI Integration

This document describes the planned workflow for automated portfolio generation using AI. No AI implementation is currently included — this is a forward-looking design specification.

---

## Overview

Students accumulate numerous work artifacts during their academic and professional journey. Today, populating a portfolio requires manually translating these artifacts into structured data. With AI integration, students would upload their raw work artifacts, and an AI assistant would extract the relevant information and automatically populate the portfolio data models.

---

## Student Work Artifacts

The following artifact types are supported by the current data model:

| Artifact | Example Formats | Target Data Model Fields |
|---|---|---|
| Resume / CV | PDF, DOCX | `personalInfo`, `education`, `experience`, `skills`, `achievements` |
| GitHub Repository | URL, README | `projects.title`, `projects.overview`, `projects.technologies`, `projects.githubUrl` |
| Project Documentation | PDF, Markdown, Notion export | `projects.features`, `projects.challenges`, `projects.architectureDiagram` |
| Certificates | PDF, PNG | `achievements.title`, `achievements.issuer`, `achievements.date` |
| Presentations | PPTX, PDF, Google Slides | `caseStudyDetail.presentationLink`, `proofOfWork` entries |
| Reports | PDF, DOCX | `caseStudyDetail.executiveSummary`, `caseStudyDetail.businessProblem`, `caseStudyDetail.outcome` |
| Case Studies | PDF, DOCX | `caseStudyDetail` — full object with objectives, analysis, recommendations |
| Financial Models | XLSX, PDF | `caseStudyDetail.financialAnalysis`, `caseStudyDetail.riskAssessment` |

---

## Proposed AI Workflow

```
Student uploads artifacts
        │
        ▼
┌─────────────────────┐
│   Ingestion Layer   │  Parse PDF, DOCX, images, URLs
│   (OCR + parser)    │  Extract raw text and metadata
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│   AI Extraction     │  LLM processes extracted text
│   (LLM)             │  Identifies entities, relationships,
│                     │  and maps them to data model fields
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│   Structured Data   │  Produces typed objects matching
│   (JSON)            │  EngineeringData or MBAData interfaces
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│   Portfolio Render  │  Template consumes structured data
│   (React App)       │  and renders the complete portfolio
└─────────────────────┘
```

### Step 1: Ingestion

A backend service accepts uploaded files via an API endpoint. Each file is parsed:

- **PDF/DOCX**: Extracted via a document parser (e.g., pdf.js, mammoth.js, or a cloud document AI service)
- **Images**: Text extracted via OCR (e.g., Tesseract, Google Cloud Vision)
- **URLs**: Content fetched and parsed (GitHub API for repositories, metadata extraction for shared documents)

### Step 2: AI Extraction

The extracted raw text is sent to an LLM (e.g., GPT-4, Claude) with a structured prompt that:

1. Identifies the domain (Engineering or MBA) based on artifact content
2. Extracts entities matching the `EngineeringData` or `MBAData` interface
3. Outputs validated JSON conforming to the TypeScript types defined in `src/types/template.ts`

Example prompt structure:

```
You are a portfolio data extraction assistant.
Given the following resume and project documents, output a JSON object
matching this TypeScript interface:

interface EngineeringData {
  personalInfo: { name, title, tagline, email, bio, ... }
  skills: { name, level, category }[]
  experience: { company, role, duration, description, technologies }[]
  projects: { title, overview, features, technologies, ... }[]
  ...
}
```

### Step 3: Structured Data

The AI output is validated against the TypeScript interfaces. Invalid or missing fields fall back to sensible defaults or are omitted. The resulting JSON is saved as a data file that the template can consume directly.

### Step 4: Rendering

The React template reads the structured data (via the existing `engineeringData` / `mbaData` exports) and renders the portfolio with zero code changes. All labels, text, and configuration are already data-driven.

---

## Why No AI Is Built In

- **Cost**: LLM API calls are expensive at scale and require backend infrastructure
- **Privacy**: Student data should not be sent to third-party APIs without consent and proper data handling agreements
- **Accuracy**: AI extraction needs human review — the system is designed so that extracted data is a starting point, not a final product
- **Flexibility**: Different programs may want different AI providers, extraction strategies, or validation rules

The template is designed so that when an AI pipeline is ready, it simply needs to produce JSON matching the existing interfaces. No template code changes are required.

---

## Data Model Compatibility

All TypeScript interfaces in `src/types/template.ts` are designed for machine generation:

- **No optional ambiguity** — every field has a clear type; nullable fields use `?` explicitly
- **Flat where possible** — nested objects are kept to a minimum for easier LLM output generation
- **Labels separated** — user-facing display text is in a separate `labels` namespace, not mixed with content data
- **Arrays for lists** — skills, experience, projects, case studies, achievements are all arrays; the template handles empty arrays gracefully

An AI system can generate the `labels` object once (from personal information and domain) and the content objects from artifacts. The two concerns are fully decoupled.
