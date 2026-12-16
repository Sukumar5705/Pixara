# Pixara

**Cloud Photo Management & Secure Client Gallery Platform**

Pixara is a full-stack MERN application designed for photographers and photography teams to organize events, manage team assignments, upload and curate photographs, and deliver selected images to clients through PIN-protected galleries.

It centralizes the photography delivery workflow while separating internal team operations from public client access.

**Developer:** E. Sukumar  
**Assessment:** Software Developer Intern — Frigga Cloud Labs  
**AI development tool:** Code0 VS Code Extension

> **Assessment scope:** Pixara is an existing personal project. For this assessment, I used Code0 to analyze the existing implementation, improve PIN handling, validate event identifiers, preserve gallery URLs during republishing, and add regression tests. The original application and assessment-specific improvements are distinguished throughout this document.

## Table of Contents

- [Problem Statement](#problem-statement)
- [Features and Functionality](#features-and-functionality)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Database Design](#database-design)
- [API Overview](#api-overview)
- [Setup and Installation](#setup-and-installation)
- [Running the Application](#running-the-application)
- [Testing and Debugging](#testing-and-debugging)
- [Screenshots and Demonstration](#screenshots-and-demonstration)
- [AI Development Experience — Code0](#ai-development-experience--code0)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

## Problem Statement

Photography teams frequently manage photographs, client deliveries and team assignments using separate tools. This can result in fragmented workflows, duplicate file handling, inconsistent access permissions and difficulty sharing curated photographs with clients.

Pixara addresses this problem by providing a centralized platform for managing photography events, organizing team responsibilities, storing image files in the cloud, selecting photographs and delivering controlled client galleries without requiring clients to create an account.

## Features and Functionality

| Feature | Description |
| --- | --- |
| Authentication | JWT-based authentication with hashed user passwords. |
| Event management | Create, update, view and delete photography events. |
| Team collaboration | Assign team members to events and restrict their access to assigned work. |
| Cloud photo storage | Upload photographs through the Express backend to Backblaze B2 object storage. |
| Photo curation | Administrators select or deselect photographs for client delivery. |
| Client galleries | Publish selected photographs under a shareable gallery URL protected by a six-digit PIN. |
| Temporary image links | Generate time-limited signed URLs for accessing objects stored in B2. |
| Gallery management | Republish galleries without changing their shared URLs, update PINs and deactivate galleries. |
| Input validation | Validate credentials, gallery PINs and event identifiers; return appropriate API errors. |

### User Roles

| Role | Responsibilities |
| --- | --- |
| Administrator | Manage events, create/manage team access, curate photographs and publish or deactivate galleries. |
| Team member | Access assigned events and upload or manage permitted photographs. |
| Client (public visitor) | Open a shared gallery URL, enter a valid PIN and view selected images. No internal account is required. |

### Core Workflow

1. An administrator signs in and creates an event.
2. Team members are assigned to the event.
3. Authorized users upload photographs to cloud storage.
4. The administrator selects the photographs for client delivery.
5. A PIN-protected gallery is published and its URL is shared with the client.
6. The client enters the correct PIN to view the selected images using temporary signed URLs.
7. The administrator can republish the gallery while retaining its existing URL, or deactivate it when necessary.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, TypeScript, Vite, Tailwind CSS |
| Routing and state | React Router, TanStack Query, Zustand |
| Forms and validation | React Hook Form, Zod |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Cloud object storage | Backblaze B2, AWS SDK (S3-compatible client) |
| Security | JWT, bcryptjs, Helmet, express-rate-limit, express-validator |
| Testing | Jest, Supertest, Vitest, React Testing Library |
| Development | Git, GitHub, VS Code, Code0, ESLint |

MongoDB stores structured application data and image metadata; the original image files are stored in Backblaze B2 rather than inside MongoDB documents.

## Application Architecture

Pixara follows a modular client-server architecture. The React frontend communicates with REST APIs exposed by Express. Backend middleware authenticates requests, checks authorization and validates input. Controllers coordinate database operations and cloud storage through Mongoose models and a dedicated B2 service.

```mermaid
flowchart TD
    A[Admin / Team Member / Client] --> B[React + TypeScript Frontend]
    B -->|HTTP / JSON / File Upload| C[Express REST API]
    C --> D[Authentication, Authorization and Validation]
    D --> E[Controllers]
    E --> F[Mongoose Models]
    F --> G[(MongoDB)]
    E --> H[B2 Storage Service]
    H --> I[(Backblaze B2)]
    E -->|Gallery Data and Temporary Signed URLs| B
```

### Authentication and Authorization

- User passwords are hashed using bcryptjs.
- Protected APIs accept JWTs through the `Authorization: Bearer <token>` header.
- Authorization middleware distinguishes administrators from team members and checks event assignments where required.
- Gallery PINs are hashed before storage and verified with bcryptjs.
- PIN verification is rate-limited to reduce repeated guessing attempts.

### Photo Upload and Delivery

The frontend's primary upload workflow sends image data to the backend's upload proxy. The backend sends the file to Backblaze B2 and stores its metadata in MongoDB. Existing signed-upload endpoints also exist for alternate upload flows. When a gallery PIN is successfully verified, the backend retrieves selected photos and returns temporary signed read URLs.

```mermaid
sequenceDiagram
    participant F as React Frontend
    participant A as Express API
    participant M as MongoDB
    participant S as Backblaze B2
    F->>A: Upload photo with JWT and event ID
    A->>M: Validate event access
    A->>S: Upload image bytes
    A->>M: Save photo metadata
    A-->>F: Upload result
    F->>A: Verify gallery URL and PIN
    A->>M: Check gallery and retrieve selected photos
    A->>S: Prepare signed read URLs
    A-->>F: Gallery data and temporary URLs
```

## Project Structure

```text
Pixara/
├── backend/
│   ├── config/         # MongoDB and B2 configuration
│   ├── controllers/    # Authentication, event, photo and gallery logic
│   ├── middleware/     # Authorization, validation and error handling
│   ├── models/         # Mongoose schemas
│   ├── routes/         # REST API routes
│   ├── services/       # Cloud storage integration
│   ├── utils/          # PIN, slug and token helpers
│   ├── scripts/        # Administrator seed script
│   ├── tests/          # Jest and Supertest suites
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/         # API clients
│   │   ├── components/  # Reusable and domain-specific UI
│   │   ├── tests/       # Vitest and component tests
│   │   └── App.tsx
│   └── package.json
├── ARCHITECTURE.md
├── PROJECT_FILES.md
├── TESTING.md
└── README.md
```

## Database Design

| Collection | Purpose | Representative fields |
| --- | --- | --- |
| Users | Identity and access management | `name`, `email`, `password`, `role` |
| Events | Photography projects and assignments | `title`, `description`, `createdBy`, `teamMembers`, `status` |
| Photos | Cloud image metadata and selection status | `event`, `uploadedBy`, `storageKey`, `originalName`, `size`, `mimeType`, `isSelected` |
| Galleries | Published gallery identity and access control | `event`, `slug`, `pin` (hashed), `isActive`, `publishedAt` |

```mermaid
erDiagram
    USER ||--o{ EVENT : creates
    USER }o--o{ EVENT : assigned_to
    USER ||--o{ PHOTO : uploads
    EVENT ||--o{ PHOTO : contains
    EVENT ||--o| GALLERY : publishes
```

## API Overview

The primary REST API endpoints include the following. Authenticated endpoints require a valid bearer token and the applicable role or event access permission.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve the authenticated user |
| GET | `/api/auth/team-members` | Retrieve team members (admin) |
| GET | `/api/events` | List accessible events |
| POST | `/api/events` | Create an event (admin) |
| GET | `/api/events/:id` | Retrieve an accessible event |
| PUT | `/api/events/:id` | Update an event (admin) |
| PUT | `/api/events/:id/team` | Assign team members (admin) |
| DELETE | `/api/events/:id` | Delete an event (admin) |
| POST | `/api/photos/upload?eventId=:id` | Upload image bytes using the backend proxy |
| POST | `/api/photos/signed-url` | Request a signed upload URL |
| GET | `/api/photos/event/:eventId` | List permitted event photos |
| PATCH | `/api/photos/:id/select` | Toggle a photo's selection (admin) |
| DELETE | `/api/photos/:id` | Delete an authorized photo |
| POST | `/api/galleries/publish` | Publish or republish a gallery (admin) |
| POST | `/api/galleries/:slug/verify` | Verify a gallery PIN and return selected photos |
| GET | `/api/galleries/event/:eventId` | Retrieve published gallery credentials (admin) |
| PATCH | `/api/galleries/:id/deactivate` | Deactivate a gallery (admin) |

Common responses include `200` for success, `201` for creation, `400` for invalid inputs, `401` for failed authentication or PIN verification, `403` for insufficient permission, `404` for missing resources and `429` for rate-limited requests.

## Setup and Installation

### Prerequisites

- Node.js **22.13+ (22.x LTS)** or another version supported by the project's dependencies, including ESLint and Vite
- npm and Git
- MongoDB running locally or a MongoDB Atlas connection
- A Backblaze B2 bucket and appropriately scoped application credentials for real image uploads

### 1. Clone the Repository

Copy the repository's HTTPS clone URL from GitHub and run:

```bash
git clone <repository-url>
cd <repository-directory>
```

### 2. Install Dependencies

```bash
cd backend
npm install
cd ../frontend
npm install
cd ..
```

Use `npm ci` once the committed lock files have been checked for consistency. The assessment's earlier setup identified a backend lock-file synchronization issue; do not assume clean installation with `npm ci` until revalidated.

### 3. Configure Backend Environment Variables

Copy `backend/.env.example` to `backend/.env` and replace placeholders with your own values. Example:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/pixara
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRE=7d

B2_ENDPOINT=https://s3.us-west-004.backblazeb2.com
B2_REGION=us-west-004
B2_BUCKET_NAME=your_bucket_name
B2_KEY_ID=your_b2_key_id
B2_APPLICATION_KEY=your_b2_application_key

FRONTEND_URL=http://localhost:5173
MAX_FILE_SIZE_MB=20

ADMIN_NAME=Demo Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_strong_unique_password
```

Use the endpoint and region assigned to your own B2 bucket. The existing project includes `MAX_FILE_SIZE_MB` in its example configuration; the current proxy upload route uses a hard-coded limit, so changing this variable alone does not guarantee enforcement.

### 4. Configure Frontend Environment Variables

Create `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Never commit `.env` files, production database credentials, B2 keys or JWT secrets. Only commit sanitized example configuration.

### 5. Create an Administrator

With MongoDB available and the administrator seed variables configured, run the supplied seed script from `backend/`:

```bash
npm run seed:admin
```

Use the administrator credentials you configured to sign in locally. Do not reuse real client or production credentials for demonstrations.

## Running the Application

Start MongoDB before launching the application if using the local database configuration.

**Terminal 1 — Backend**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm run dev
```

| Service | Local URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| REST API base URL | http://localhost:5000/api |

For a frontend production build and local preview:

```bash
cd frontend
npm run build
npm run preview
```

To start the backend without the development watcher, run `npm start` from `backend/`.

## Testing and Debugging

Pixara separates the Express application from its server entry point, enabling API tests through Supertest. Backend tests cover authentication, event management, photo workflows, authorization and galleries. Frontend tests cover authentication, gallery behavior and user workflows.

### Backend Tests

Ensure a **local test MongoDB instance is available at `127.0.0.1:27017`**. The existing test helper uses local MongoDB and creates disposable test databases. Do not point test code at a production database. Object storage operations are mocked where applicable.

```bash
cd backend
npm test -- --runInBand
```

Run individual suites:

```bash
npm test -- --runInBand tests/galleries.test.js
npm test -- --runInBand tests/events.test.js tests/photos.test.js
```

### Frontend Tests and Static Checks

```bash
cd frontend
npm run test:run
npm run build
npm run lint
```

### Recorded Assessment Results

The following results come from the recorded development terminal output. Results are identified by their respective run rather than being added together.

| Check | Recorded result |
| --- | --- |
| Complete backend suite (recorded before the latest gallery regression update) | 4 suites passed; 69 tests passed |
| Latest targeted gallery suite | 25 passed, 0 failed |
| Targeted event and photo suites after identifier validation | 31 passed |
| Frontend tests | 3 test files passed; 21 tests passed |
| Frontend production build | Passed |
| Frontend ESLint | Failed: 17 errors and 1 warning |

The full backend suite should be rerun after the final gallery test update to establish the final aggregate test count. The targeted gallery and event/photo counts overlap with the full suite and are not additional totals.

### Manual Verification Checklist

Use demo data to independently validate these scenarios before submission:

- [ ] Administrator can sign in and create an event.
- [ ] Administrator can assign a team member to the event.
- [ ] Assigned team member can upload photos; unassigned members are denied access.
- [ ] Administrator can select photographs and publish a gallery.
- [ ] Invalid PIN formats are rejected; valid six-digit PINs retain leading zeros.
- [ ] Malformed event IDs return 400; well-formed missing IDs return 404.
- [ ] Republishing preserves the gallery URL and accepts the updated PIN.
- [ ] The previous PIN is rejected after republishing (manual check remains important).
- [ ] Only selected photographs are displayed in the client gallery.
- [ ] Deactivating a gallery prevents subsequent gallery verification.
- [ ] The completed automated test suites and frontend build have been rerun on the final commit.

## Screenshots and Demonstration

Add real screenshots captured from your running application under `docs/screenshots/`, then replace the entries below with relative Markdown image links. Do not use real client photographs or display credentials.

| View | Suggested screenshot |
| --- | --- |
| Administrator dashboard | `docs/screenshots/dashboard.png` |
| Event and team management | `docs/screenshots/event-management.png` |
| Photo management and selection | `docs/screenshots/photo-management.png` |
| PIN-protected client gallery | `docs/screenshots/gallery-access.png` |
| Automated test output | `docs/screenshots/test-results.png` |

<!-- After saving real screenshots, uncomment or add image links such as:
![Pixara dashboard](docs/screenshots/dashboard.png)
![Event management](docs/screenshots/event-management.png)
![Photo management](docs/screenshots/photo-management.png)
![PIN-protected client gallery](docs/screenshots/gallery-access.png)
-->

**Live application:** Add the verified deployment URL, if available.  
**Short demonstration:** Add a video link, if recorded.

Suggested two-minute demonstration: sign in, create an event, upload and select a photo, publish a gallery, open it using its PIN, republish it and confirm the URL remains unchanged. Show the test results and explain the assessment improvements.

## AI Development Experience — Code0

I used the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) during the assessment to analyze Pixara's existing architecture, identify implementation defects, make focused changes and develop regression tests. Rather than replacing the entire application with AI-generated code, the work targeted three specific engineering problems.

### Activity 1: Secure Gallery PIN Handling

**Problem:** The gallery publishing implementation accepted incorrectly formatted custom PINs, while PIN generation depended on `Math.random()`. This was inconsistent with the six-digit PIN workflow and permitted weak or invalid access codes.

**Code0 contribution:**

- Replaced `Math.random()` with Node.js `crypto.randomInt()` to generate digits using a cryptographically secure random source.
- Introduced a reusable `validatePin.js` utility for strict six-digit string validation.
- Updated publishing and verification logic to return HTTP 400 for invalid PIN formats.
- Preserved leading zeros by keeping PINs as strings instead of numeric values.
- Retained existing PIN hashing and added regression tests for generated PIN format, leading zeros and invalid inputs, including short, long, alphabetic and numeric PIN values.

**Debugging:** Expanded verification coverage encountered the existing PIN rate limiter (10 attempts per IP within 15 minutes). Code0 identified the test-suite interaction and consolidated verification cases without weakening production rate limits.

**Verification and outcome:** The recorded targeted gallery test run passed all **24 tests**. The checks established that the generated PIN matches the six-digit format and that invalid input formats are rejected. The implementation preserves leading zeros and retains bcrypt-based PIN storage.

**Files involved:** `backend/utils/generatepin.js`, `backend/utils/validatePin.js`, `backend/controllers/galleryController.js`, `backend/tests/galleries.test.js`.

### Activity 2: MongoDB ObjectId Validation and API Error Handling

**Problem:** Invalid event identifiers could reach `Event.findById()`, trigger a Mongoose casting error and return HTTP 500 even though the problem originated in the client's request.

**Code0 contribution:**

- Extracted a reusable ObjectId check in the existing `validateObjectId.js` middleware.
- Added an early validation check to `eventAccess.js` before querying MongoDB.
- Returned HTTP 400 for malformed event identifiers while preserving HTTP 404 for valid but nonexistent events.
- Retained existing authentication and event-assignment authorization logic.
- Added regression tests for invalid and nonexistent event identifiers through the photo signed-URL API.

**Debugging:** The change addressed the underlying validation issue rather than converting every database exception into a client error. Existing authorization behavior was preserved.

**Verification and outcome:** The recorded event and photo test suites passed **31 tests**. The new regression checks distinguish malformed identifiers (400) from missing resources (404), while existing permission checks continue to pass.

**Files involved:** `backend/middleware/validateObjectId.js`, `backend/middleware/eventAccess.js`, `backend/tests/photos.test.js`.

### Activity 3: Gallery URL Stability

**Problem:** Republishing an existing gallery generated a new URL slug, invalidating previously shared client links.

**Code0 contribution:**

- Analyzed the existing gallery publishing controller.
- Modified slug generation to occur only during initial publication.
- Preserved existing slugs during subsequent publishing operations.
- Retained PIN updates and hashing behavior.
- Added regression coverage for URL consistency, existing-gallery count and updated PIN verification.

**Debugging:** Additional verification requests encountered the existing gallery PIN rate limit. The test was adjusted to remain within the limit without modifying production security controls. The explicit old-PIN rejection assertion was removed during this adjustment; it remains a recommended manual check or future isolated regression test.

**Verification and outcome:** Previously shared gallery URLs remain stable when galleries are republished. All **25 gallery tests passed** in the final recorded targeted test run, including URL stability and verification with the updated PIN.

**Files involved:** `backend/controllers/galleryController.js`, `backend/tests/galleries.test.js`.

### Independent Understanding and Verification

The three changes target different engineering concerns: secure credential generation and input validation, predictable REST API error handling, and stable resource identifiers for a better client experience. Their correctness depends on backend enforcement rather than frontend controls alone.

The recorded tests provide reproducible evidence of the implemented behavior. Independent review should compare the changes against their original behavior, inspect the affected controllers and middleware, run the tests without relying solely on AI summaries, and manually verify the important workflows listed in the testing section.

<!-- Before submission, add a short first-person note describing the checks YOU personally performed, e.g. the diff you reviewed, tests you ran or API responses you inspected. Only claim work you actually completed. Optionally add real Code0 screenshots and corresponding commit links. -->

## Known Limitations

- The application requires MongoDB and valid Backblaze B2 configuration for real upload and delivery workflows.
- Backend integration tests require a local MongoDB instance; complete browser-to-cloud end-to-end testing is not included.
- Frontend tests and production build passed, but the recorded lint run still contains 17 errors and 1 warning, particularly explicit `any` types and state updates within effects.
- Dependency installation reported 21 vulnerabilities (11 moderate, 7 high and 3 critical) in the recorded frontend npm audit summary. These require dependency review and retesting before production use; no claim of production security readiness is made.
- The proxy upload limit is hard-coded and comprehensive image content validation is not yet implemented. CORS configuration is also permissive in the original implementation.
- Event deletion does not yet guarantee cascading cleanup of related photo records, galleries and stored files; orphaned resources require additional handling.
- Large photo collections do not yet have comprehensive server-side pagination.
- The recorded Mongoose test output includes a duplicate `storageKey` index warning, and the backend test command forces Jest to exit; both deserve follow-up maintenance.
- The old-PIN rejection scenario after republishing should be verified independently or restored in an isolated regression test.

## Future Improvements

- Implement reliable event deletion with related gallery, photo and cloud object cleanup and explicit failure recovery.
- Enforce supported image content types and configurable upload limits; restrict CORS to approved frontend origins.
- Resolve dependency audit findings, lint errors and schema index duplication.
- Add pagination, image thumbnails and optimized loading for large galleries.
- Add browser end-to-end tests, automated CI checks and reproducible test database setup.
- Improve observability with structured logging and operational metrics.

---

Developed by **E. Sukumar**. Assessment-specific engineering improvements were made using Code0, with recorded automated regression tests and documented remaining limitations.
