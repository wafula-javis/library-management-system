
---

## 3. `CONTRIBUTIONS.md`

```markdown
# Team Contributions

## Team Members

| Name | Role | GitHub Username |
|---|---|---|
| [Member 1 Name] | Team Lead / PM | @username1 |
| [Member 2 Name] | Backend Lead | @username2 |
| [Member 3 Name] | Frontend Lead | @username3 |
| [Member 4 Name] | QA & Deployment Lead | @username4 |

> **Note**: Replace the placeholder names and usernames above with your actual team information.

---

## Individual Contribution Logs

### [Member 1] — Team Lead / PM

**Role Summary**: Coordinated the project, managed integration of all weekly work, and ensured the final product met all rubric requirements.

**What I Built**:
- Set up the shared GitHub repository with proper branching strategy (`feature/*` → PRs → `main`)
- Created the GitHub Projects task board with weekly milestones
- Coordinated the merge of all team members' Week 1–5 implementations into the shared codebase
- Resolved merge conflicts during integration sprint
- Wrote the README.md and DEPLOYMENT.md documentation
- Prepared and delivered the 5–7 minute demo presentation
- Conducted code reviews on all pull requests (minimum 1 review per PR)

**Key Commits**:
- `feat: initial project structure and README`
- `docs: complete deployment guide`
- `chore: integrate all weekly modules into app.module`
- `docs: add screenshots and finalize README`
- `chore: resolve merge conflicts from integration sprint`

**Hours Contributed**: ~25 hours

---

### [Member 2] — Backend Lead

**Role Summary**: Designed the database schema, built all backend modules, and implemented the authentication and authorization system.

**What I Built**:
- **Prisma Schema**: Designed all models (User, Book, Genre, BorrowRequest, SpaceBooking, Review) with proper relations, enums (Role, BorrowStatus, BookingStatus), and indexes
- **Authentication System**: JWT strategy with Passport, bcrypt password hashing, JwtAuthGuard, RolesGuard, and @Roles() decorator
- **Books Module**: Full CRUD with query-based filtering (genreId, search), pagination (skip/take), and Prisma where clause building
- **Genres Module**: Full CRUD with book count aggregation
- **Borrow Requests Module**: Create from reading list, status workflow (PENDING → APPROVED → BORROWED → RETURNED), auto-calculated fines using pure `calculateFine()` function, available copies tracking
- **Bookings Module**: Server-side conflict detection throwing `ConflictException` on time overlap
- **Spaces Module**: Static space definitions served via API
- **Reviews Module** (Advanced Feature): Create/list/delete reviews with 1-per-user-per-book constraint, average rating calculation
- **Seed Script**: 5 genres, 16 books across genres, 2 users (librarian + patron), sample borrow request and booking
- **Unit Tests**: 7 test cases for `calculateFine()` covering on-time, early, late, custom rate, Date objects
- **e2e Tests**: Comprehensive test suite covering auth, role checks, booking conflicts, and reviews

**Key Commits**:
- `feat: prisma schema with all models and enums`
- `feat: auth module with JWT and role guards`
- `feat: books module with search and pagination`
- `feat: borrow-requests module with fine calculator`
- `feat: bookings module with conflict detection`
- `feat: reviews module for advanced feature`
- `test: unit tests for fine calculator (7 cases)`
- `test: e2e tests for critical flows`
- `feat: seed script with sample data`

**Hours Contributed**: ~30 hours

---

### [Member 3] — Frontend Lead

**Role Summary**: Built the entire React frontend, including all pages, components, routing, and styling.

**What I Built**:
- **App Structure**: React 18 with Vite, React Router v6, Context API for state management
- **Catalog Browsing**: HomePage with responsive BookGrid, debounced SearchBar (setTimeout + cleanup), genre filter dropdown, pagination controls
- **Book Detail**: Full book info page with genre badge, available copies, and integrated review section
- **Reading List**: ReadingListContext with `ADD_BOOK` / `REMOVE_BOOK` / `CLEAR_LIST` reducer actions, persisted to and restored from localStorage
- **Authentication Pages**: LoginPage and RegisterPage with controlled forms, JWT storage in localStorage, guest reading list merge on login (stretch)
- **Protected Routes**: ProtectedRoute component that redirects to /login when no token is present
- **Space Booking**: SpaceBookingPage with controlled form (space dropdown from API, date picker with min=today, start/end time inputs, purpose textarea)
- **Admin Dashboard**: AdminBooks, AdminBorrowRequests, and AdminBookings pages with status workflows, filtering, and action buttons
- **Review Components**: StarRating (interactive and display modes), ReviewForm with validation, ReviewList with delete capability
- **Navbar**: Displays reading list count badge, user status, role-based admin links, logout button
- **CSS**: Complete responsive design with skeleton loading states, error/empty states, consistent color scheme, mobile breakpoints

**Key Commits**:
- `feat: react app with routing and context providers`
- `feat: catalog browsing with search and filters`
- `feat: auth pages and protected routes`
- `feat: reading list with localStorage persistence`
- `feat: space booking form UI`
- `feat: admin dashboard pages`
- `feat: book reviews and star ratings UI`
- `style: complete responsive CSS design`
- `feat: skeleton loading and empty states`

**Hours Contributed**: ~30 hours

---

### [Member 4] — QA & Deployment Lead

**Role Summary**: Ensured code quality through testing, deployed the application to production, and verified all user flows.

**What I Built**:
- **Deployment — Backend**: Configured Railway with PostgreSQL, Docker, auto-migrations, environment variables, and health checks
- **Deployment — Frontend**: Configured Vercel with SPA routing, environment variables, and asset caching
- **CI/CD Pipeline**: Created GitHub Actions workflow for automated testing on PRs and pushes to main
- **Unit Tests**: Wrote and verified 7 passing Jest tests for `calculateFine()` function
- **e2e Tests**: Wrote comprehensive Supertest suite covering:
  - Auth flow (login with valid/invalid credentials)
  - Role checks (patron cannot update borrow status → 403)
  - Booking conflict detection (overlap → 409, non-overlap → 201)
  - Reviews (create, duplicate rejection, rating validation, list)
- **Regression Testing**: Manually tested all user flows:
  - Search → Reading List → Borrow Request → Return
  - Space Booking with conflict detection
  - Admin flows (approve/reject borrow requests, confirm/cancel bookings)
- **Documentation**: Took screenshots for README, verified deployed version matches submitted repository
- **Environment Configuration**: Set up `.env.example` files, `.gitignore` rules, and production environment variables

**Key Commits**:
- `ci: github actions workflow for PR testing`
- `deploy: railway dockerfile and config`
- `deploy: vercel configuration for SPA`
- `test: unit tests for fine calculator`
- `test: e2e tests for critical flows`
- `docs: screenshots and final README polish`
- `fix: resolve CORS issues in production`
- `fix: add vercel.json for SPA routing`

**Hours Contributed**: ~25 hours

---

## Git Collaboration Evidence

### Branching Strategy

We agreed on the following branching strategy at the start of the capstone:
