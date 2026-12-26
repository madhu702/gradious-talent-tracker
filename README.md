# Gradious Talent Tracker 🎓

A full-stack **MERN-based Student Placement Management Portal** designed to simplify campus recruitment and placement activities. The platform connects students and placement administrators, making it easier to manage placement drives, track applications, and communicate important updates.

## 🚀 Features

### 👨‍💼 Admin Module
- Admin authentication and dashboard.
- Create, update, and manage placement drives.
- View registered students and manage student information.
- View students who applied for specific placement drives.
- Track and manage application statuses.
- Send notifications to all students, applicants of a particular drive, or individual students.

### 👨‍🎓 Student Module
- Student registration and authentication.
- Student profile creation and management.
- Browse and search available placement drives.
- View detailed job descriptions and eligibility criteria.
- Apply for placement opportunities.
- Upload and manage resumes.
- Track application status.
- Receive real-time notifications and application updates.

### 🔔 Real-Time Notifications
- Integrated Socket.IO for real-time communication.
- Instant application status updates.
- Notifications for placement announcements and important updates.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Real-Time Communication | Socket.IO |
| API Communication | Axios, REST APIs |
| Authentication | JWT |
| File Storage | Cloudinary |
| Version Control | Git, GitHub |

## 📂 Project Structure

```text
Gradious-Talent-Tracker/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── uploads/
│   ├── index.js
│   ├── package.json
│   └── package-lock.json
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/madhu702/gradious-talent-tracker.git
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd gradious-talent-tracker/Backend
```

Install dependencies:

```bash
npm install
```

Configure your environment variables in a `.env` file according to the variables used in your backend code.

Example configuration:

```env
PORT=4000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend server:

```bash
node index.js
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd gradious-talent-tracker/Frontend
```

Install dependencies:

```bash
npm install
```

Configure the frontend environment variables as required by your API configuration.

Example:

```env
VITE_API_URL=http://localhost:4000/api
VITE_SOCKET_URL=http://localhost:4000
```

Start the frontend development server:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

## 🔄 Application Workflow

1. Administrators create and publish placement drives.
2. Students register and complete their profiles.
3. Students browse available drives and apply for eligible opportunities.
4. Administrators review applications and update application statuses.
5. Students receive notifications about application updates.
6. Administrators communicate placement announcements to students.

## 🔐 Security

- Role-based access control for Admin and Student users.
- JWT-based authentication.
- Protected routes and API endpoints.
- Environment variables for sensitive configuration.
- Secure resume upload and management.

## 🎯 Project Objective

The primary objective of Gradious Talent Tracker is to streamline campus placement activities by providing a centralized platform for students and placement administrators.

It reduces manual placement management efforts and improves communication, application tracking, and recruitment coordination.

## 👨‍💻 Author

**Madhukar Maggidi**

- GitHub: [@madhu702](https://github.com/madhu702)
- LinkedIn: [LinkedIn Profile](https://www.linkedin.com/)

---

⭐ If you find this project interesting, feel free to explore the repository!