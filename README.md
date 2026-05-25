# Student Course Management System

A complete backend system with REST API and frontend UI for managing students and their course assignments.

## ✅ Working Credentials

| Role | Username | Password |
|------|----------|----------|
| **Admin** | `admin` | `admin123` |
| **Student** | `john_doe` | `admin123` |
| **Student** | `jane_smith` | `admin123` |

> **Note:** All users use password `admin123`

## 🚀 Features

- ✅ Student registration with course assignment
- ✅ CRUD operations for students (Admin only)
- ✅ Course management
- ✅ JWT Authentication (Admin & Student roles)
- ✅ Role-Based Access Control (RBAC)
  - **Admin**: Full CRUD access (Create, Read, Update, Delete)
  - **Student**: Read-only access to own data only
- ✅ Stored procedures for data integrity
- ✅ Transaction management for updates
- ✅ Cascade/Restrict delete options
- ✅ Responsive web UI

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT, bcryptjs
- **Frontend**: HTML5, CSS3, JavaScript

## 📋 Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 📁 Project Structure

student-course-api/
│
├── server.js # Main Express server
├── database.sql # PostgreSQL schema
├── package.json # Dependencies
├── package-lock.json # Lock file
├── .env # Environment variables
├── fix-hash.js # Password hash fixer script
│
├── public/ # Frontend files
│ └── index.html # Main UI
│
└── README.md # Documentation


## 🔧 Installation

### 1. Install dependencies
```bash
npm install