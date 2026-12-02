# 📚 Library Management System

A full-stack library management application built with **NestJS**, **Prisma**, **PostgreSQL**, **React**, and **Vite**. Patrons can browse the catalog, manage a reading list, borrow books, book study spaces, and leave reviews. Librarians have an admin dashboard for managing borrow requests, bookings, and inventory.

---

## 🌐 Live Deployed URLs

- **Frontend**: https://library-management-system.vercel.app
- **Backend API**: https://library-management-system-api.railway.app
- **API Docs**: https://library-management-system-api.railway.app/api

---

## ✨ Features

### Core Features

| Feature | Description |
|---|---|
| **Catalog Browsing** | Responsive grid of books with genre filtering, debounced live search (title/author), and pagination |
| **Book Detail Pages** | Full book info, genre badge, available copies, and user reviews with star ratings |
| **Reading List** | Client-side context with `ADD_BOOK` / `REMOVE_BOOK` / `CLEAR_LIST` actions, persisted to `localStorage` |
| **Authentication** | JWT-based auth with bcrypt password hashing, register/login flows, role-based access (PATRON / LIBRARIAN) |
| **Borrow Requests** | Patrons submit borrow requests from their reading list; librarians approve/reject/track returns with auto-calculated fines |
| **Space Booking** | Controlled form with space dropdown, date picker, start/end time; server-side conflict detection throws `ConflictException` |
| **Admin Dashboard** | Librarian-only routes for managing books, borrow requests, and space bookings with status workflows |
| **Protected Routes** | `ProtectedRoute` component redirects unauthenticated users to `/login` |

### Advanced Feature: Book Reviews & Star Ratings ⭐

- Patrons can leave a **1–5 star rating** and optional text review on any book
- One review per user per book (enforced via `@@unique([bookId, userId])`)
- Average rating displayed on book cards and detail pages
- Reviews sorted by most recent, with user name and timestamp
-