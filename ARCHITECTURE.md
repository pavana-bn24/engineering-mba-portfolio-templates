# Architecture

## Template Architecture

```mermaid
flowchart TD
    subgraph Engineering["Engineering Pipeline"]
        ED[Engineering Data\nsrc/data/engineering.ts]
    end

    subgraph MBA["MBA Pipeline"]
        MD[MBA Data\nsrc/data/mba.ts]
    end

    subgraph Shared["Shared Layer"]
        SC[Shared Components\nsrc/components/sections/\nHero · About · Skills · Experience\nProofOfWork · Achievements\nResume · Contact]
        UI[UI Primitives\nsrc/components/ui/\nButton · Card · Badge · Heading\nText · Container · SectionTitle]
    end

    subgraph Render["Portfolio Renderer"]
        PT[PortfolioTemplate.tsx\nDomain state · Nav · Section orchestration]
        PD[ProjectDetail.tsx\nTechnical walkthrough]
        CD[CaseStudyDetail.tsx\nConsulting analysis]
    end

    subgraph EngOut["Engineering Template"]
        EPO[Engineering Portfolio\nProjects · GitHub · Architecture]
    end

    subgraph MBAOut["MBA Template"]
        MBO[MBA Portfolio\nCase Studies · Frameworks · Analysis]
    end

    ED --> SC
    ED --> UI
    ED --> PT
    ED --> PD
    SC --> PT
    UI --> PT
    UI --> PD
    PT --> EPO
    PD --> EPO

    MD --> SC
    MD --> UI
    MD --> PT
    MD --> CD
    SC --> PT
    UI --> PT
    UI --> CD
    PT --> MBO
    CD --> MBO
```

## Future AI Pipeline

```mermaid
flowchart LR
    subgraph Input["Student Artifacts"]
        Resume[Resume]
        GitHub[GitHub Repos]
        Reports[Reports / Docs]
        Certs[Certificates / Presentations]
    end

    subgraph AI["Future AI Layer"]
        Parser[Document Parser\nPDF · DOCX · Images · URLs]
        LLM[LLM Extractor\nEntity recognition\nRelationship mapping]
        Validator[JSON Validator\nTypeScript interface check]
    end

    subgraph Data["Structured Data"]
        EngData[EngineeringData\nsrc/data/engineering.ts]
        MBAData[MBAData\nsrc/data/mba.ts]
    end

    subgraph Render["Portfolio Renderer"]
        Template[PortfolioTemplate\nReact + Tailwind + Framer]
    end

    subgraph Output["Portfolio Output"]
        EngPortfolio[Engineering Portfolio]
        MBAPortfolio[MBA Portfolio]
    end

    Resume --> Parser
    GitHub --> Parser
    Reports --> Parser
    Certs --> Parser

    Parser --> LLM
    LLM --> Validator

    Validator --> EngData
    Validator --> MBAData

    EngData --> Template
    MBAData --> Template

    Template --> EngPortfolio
    Template --> MBAPortfolio
```

## Component Hierarchy

```mermaid
flowchart TD
    PT[PortfolioTemplate.tsx]

    PT --> Nav[Navigation Bar\nDomain toggle · Mobile menu]
    PT --> Hero[HeroSection]
    PT --> About[AboutSection]
    PT --> Skills[SkillsSection]
    PT --> Exp[ExperienceSection]
    PT --> FW{isEngineering?}

    FW -->|Yes| FP[FeaturedProjectsSection]
    FW -->|No| FC[FeaturedCaseStudiesSection]

    PT --> PoW[ProofOfWorkSection]
    PT --> Ach[AchievementsSection]
    PT --> Res[ResumeSection]
    PT --> Contact[ContactSection]
    PT --> Footer[Footer]

    PT --> PD[ProjectDetail]
    PT --> CD[CaseStudyDetail]

    Nav -->|scrollTo| Hero
    Nav -->|scrollTo| About
    Nav -->|scrollTo| Skills
    Nav -->|scrollTo| Exp
    Nav -->|scrollTo| FW
    Nav -->|scrollTo| PoW
    Nav -->|scrollTo| Ach
    Nav -->|scrollTo| Res
    Nav -->|scrollTo| Contact

    FP -->|onClick| PD
    FC -->|onClick| CD
```
