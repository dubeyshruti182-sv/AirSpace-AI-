# AirSpace AI – AI-Powered Interior Design

**AirSpace AI** is an AI-powered interior design web application that helps users explore furniture, discover interior designers, and transform room images with AI-assisted redesign.

## Project Overview

AirSpace AI allows users to upload an image of their room and generate a redesigned version while aiming to preserve the original room's architecture and perspective.

The application also provides furniture catalogue, designer listings, user profile, and settings interfaces.

## Screenshots

Add your actual project screenshots in a `screenshots` folder and display them here.

### Login Page
<img width="655" height="805" alt="image" src="https://github.com/user-attachments/assets/a87480ba-baec-4bdc-afc5-db14a5fc8858" />

### Home Page
<img width="1696" height="896" alt="image" src="https://github.com/user-attachments/assets/a8d6fc3a-263f-41ff-bc44-28db6e677980" />

### Furniture Catalogue
<img width="1552" height="897" alt="image" src="https://github.com/user-attachments/assets/1322b306-b051-4923-b028-d0ea532f7cef" />

### Interior Designers
<img width="1557" height="636" alt="image" src="https://github.com/user-attachments/assets/d0026674-b651-4d56-8e1b-44d63f778863" />

### Settings
<img width="945" height="806" alt="image" src="https://github.com/user-attachments/assets/db22e2ff-c3b6-4106-9f35-fc4413c288ca" />

<img width="1642" height="862" alt="image" src="https://github.com/user-attachments/assets/7092fb6c-8e8f-4b3b-a817-046d3fe77e1a" />

## Key Features

- User login and account interface
- Home page with interior design inspiration
- Room image upload
- AI-powered room redesign using Google Gemini
- Design modification using text instructions
- Furniture catalogue
- Interior designer listings
- User profile and settings
- Shopping cart and order-related interfaces

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend |
| TypeScript | Programming language |
| Vite | Development and build tool |
| Node.js | Backend runtime |
| Express.js | Backend server |
| Google Gemini API | AI image generation |
| Multer | Image upload handling |
| Lucide React | Icons |
| CSS | User interface styling |

## Project Structure

```text
AirSpace-AI/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── server/
│   ├── services/
│   └── types/
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── server.ts
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/dubeyshruti182-sv/AirSpace-AI.git
```

### 2. Open the project folder

```bash
cd AirSpace-AI
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root and add:

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=http://localhost:3000
```

Use your own API key. Never upload your actual `.env` file to GitHub.

### 5. Run the application

```bash
npm run dev
```

Open the local address shown in your terminal. The server is configured to use port 3000 by default.

## AI Design Workflow

1. Open the Design Room section.
2. Upload a room image.
3. Choose the room type.
4. Enter optional design preferences.
5. Generate an AI-assisted redesign.
6. Request further modifications using text instructions.

AI image generation requires a valid Gemini API key and an available supported image-generation model.

## Backend API

| Endpoint | Purpose |
|---|---|
| POST `/api/design/generate` | Generate a room design |
| POST `/api/design/:designId/modify` | Modify an existing design |

## Future Enhancements

- Improve design history and permanent storage.
- Add more interior design customization options.
- Enhance furniture and designer management.
- Improve deployment and production security.

## Author

**Shruti Dubey**

B.Sc. Computer Science Student

## Project Repository

[AirSpace AI – GitHub](https://github.com/dubeyshruti182-sv/AirSpace-AI)

---

*Built as a personal project to explore AI-powered interior design and full-stack web development.*
