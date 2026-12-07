# Smart Clinic System (LankaCare)

A full-stack outpatient clinic management and patient care portal built with **React + TypeScript + Tailwind CSS** (`clinic-frontend`) and **Spring Boot** (`clinic-backend`).

## Repository Structure

```text
smart-clinic-system/
├── clinic-frontend/    # React 19 + TypeScript + Vite + Tailwind CSS web app
└── clinic-backend/     # Spring Boot REST API (upcoming)
```

## Key Features (Frontend)

- **Public Clinic Website:** Responsive landing page, hero banner slider, clinical services & fee tiers, searchable doctors directory, clinic info, and contact pages.
- **Patient Health Portal:** Top-navigation consumer portal with upcoming appointments, doctor search & quick slot booking, digital prescriptions, and billing/invoice settlement.
- **Physician Workbench:** Role-guarded schedule & patient queue, consultation & prescription issuance modal, patient history, and availability management.
- **Admin Console:** Isolated admin portal for clinic overview KPIs, appointment operations, doctor roster management, patient records, billing analytics, and audit logs.

## Getting Started (Frontend)

```bash
cd clinic-frontend
npm install
npm run dev
```

### Build & Lint

```bash
npm run lint
npm run build
```

## Git Workflow

- `main` holds stable, verified releases.
- Feature work is developed on dedicated branches (e.g., `feature/frontend-portal`, `feature/springboot-setup`) using Conventional Commits and merged via Pull Requests.
