# Feature Development Lifecycle (FDL) Workflow

**Project:** marketRader
**Purpose:** Standardized multi-agent process for implementing new features from requirement to production.

---

## 🔄 Workflow Overview

The FDL is a 5-stage pipeline designed to ensure systemic consistency, type safety, and high-quality UX.

```mermaid
graph TD
    Start[Feature Request] --> Arch[Architect: Design & Blueprint]
    Arch --> Approval{Human Approval}
    Approval -- No --> Arch
    Approval -- Yes --> Dev[Parallel Dev: Backend + Frontend]
    Dev --> Review[Reviewer: Quality & Types]
    Review -- Fixes Needed --> Dev
    Review -- Approved --> Integ[Integrator: Connection & Wiring]
    Integ --> Test[Tester: Manual & Browser Verification]
    Test -- Bug Found --> Dev
    Test -- Pass --> End[Feature Complete]
```

---

## 🛠️ Detailed Agent Roles & Responsibilities

### 1. The Architect (Blueprint Stage)
- **Responsibility:** Prevent code sprawl and ensure a clean architecture.
- **Key Actions:**
    - Analyze existing patterns in `src/domain`, `src/application`, and `src/presentation`.
    - Define the **Data Contract** (Interfaces and Entities).
    - Determine exact **File Locations** for new code.
    - Map the **Data Flow** (UI $\rightarrow$ Use Case $\rightarrow$ Service $\rightarrow$ Infra).
- **Deliverable:** A detailed **Structure Plan** for human approval.

### 2. The Developers (Implementation Stage)
- **Backend Developer:**
    - Implements entities, infrastructure services, and application use cases.
    - Focuses on strict typing, error handling, and API efficiency.
- **Frontend Developer:**
    - Creates React components and pages.
    - Adheres to the design system (Tailwind CSS variables from `index.css`).
    - Manages state and route transitions.
- **Deliverable:** Code implementation of the approved blueprint.

### 3. The Reviewer (Quality Gate)
- **Responsibility:** Ensure technical excellence and system stability.
- **Key Actions:**
    - Run `npx tsc --noEmit` to verify zero type errors.
    - Verify implementation against the Architect's structure plan.
    - Check for unused imports, missing error handling, and pattern mismatch.
- **Deliverable:** A **Review Report** (Approved or Needs Fixes).

### 4. The Integrator (Connection Stage)
- **Responsibility:** Turn separate pieces of code into a working feature.
- **Key Actions:**
    - Wire Frontend components to Backend use cases.
    - Verify that data types passing between layers match perfectly.
    - Log and fix "integration gaps" (missing exports, incorrect imports).
- **Deliverable:** A fully connected feature pipeline.

### 5. The Tester (Validation Stage)
- **Responsibility:** Confirm the feature solves the original user problem.
- **Key Actions:**
    - Run `npm run dev` and perform manual browser testing.
    - Validate against **Acceptance Criteria** in the build plan.
    - Check browser console for hidden runtime errors.
- **Deliverable:** A **Final Test Report** with Pass/Fail status.

---

## 🏁 Quality Gates

| Gate | Trigger | Requirement for Passage |
| :--- | :--- | :--- |
| **Design Gate** | End of Architecture | Human approval of the Structure Plan |
| **Quality Gate** | After Development | `tsc` passes + Reviewer sign-off |
| **Integration Gate**| After Integration | Happy path works from UI $\rightarrow$ Backend $\rightarrow$ UI |
| **Acceptance Gate** | End of Testing | All Acceptance Criteria checked $\checkmark$ |

---

## 🚀 How to Trigger This Workflow

To start this process for a new feature, use the following prompt:
> *"I want to build [Feature Name]. Please execute the **Feature Development Lifecycle (FDL)** workflow, starting with the **Architect** to design the structure."*
