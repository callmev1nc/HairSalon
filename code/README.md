# Smart Hair Salon Visualization & Recommendation System

## Project Overview

### Project Name
💇 Smart Hair Salon Visualization & Recommendation System

### Platform
Local desktop application (Laptop-based, offline-first)

### Purpose
To allow customers to:
- Preview hairstyles and colors in real time using a laptop camera
- Receive hairstyle recommendations based on face shape and history
- Save preferences and ratings for future visits

## System Objectives

### 👨‍💻 Frontend Developer
- UI / UX
- Camera integration
- Hairstyle pre`view & color customization

### 🧠 AI / Computer Vision Engineer
- MediaPipe integration
- Face landmark extraction
- Face-shape ML module

### 🖥️ Backend Developer
- API design
- Rule-based recommendation engine
- Business logic

### 🗄️ Database Engineer
- Local database design
- Customer history & ratings
- Offline data handling

### 🧪 QA / Integration
- Feature testing
- Accuracy checks
- Edge cases

## Technology Stack
- **Frontend**: React / Electron
- **Backend**: Node.js + Express
- **Face Detection**: MediaPipe
- **Face Shape Detection**: Machine Learning model (SVM / Logistic Regression)
- **Recommendation AI**: Rule-based system
- **Database**: Local SQLite / MongoDB
- **Assets**: Free-license or AI-generated hair overlays

## System Architecture

**Flow:**
`Camera` → `MediaPipe` → `Face Landmarks`
`Face Landmarks` → `Face Shape ML Module`
`Face Shape` + `Customer Data` → `Rule-Based Recommendation Engine`
`Selected Hairstyle` → `Hair Overlay Engine`
`Ratings & History` → `Local Database`

### Frontend (UI)
- Camera View
- Gender Selection
- Hairstyle & Color Picker
- Live Hair Overlay
- Rating Interface

### Backend (Node.js / Express)
- Rule-Based Recommendation Engine
- Customer Logic
- Style Filtering
- Rating Processing

### AI / CV Layer
- MediaPipe Face Detection
- Landmark Extraction
- Face Shape ML Classification
- Overlay Position Calculation

### Local Database
- Customers
- Hairstyles
- Ratings
- Visit History

## Detailed System Flow (Step-by-Step)
1. User → Camera On
2. → MediaPipe detects face & landmarks
3. → ML module classifies face shape
4. → Hairstyle overlay applied (real-time)
5. → User selects style & color
6. → Rule-based AI recommends styles
7. → User confirms choice
8. → Haircut performed (offline)
9. → Post-cut rating saved
10. → Data stored locally

## AI & Computer Vision Design
MediaPipe is used for real-time face detection and landmark extraction. A lightweight machine learning model classifies face shape based on landmark geometry. Hairstyle overlays are applied using transparent PNG assets aligned with facial landmarks.

### Responsibility
- Detect face
- Extract facial landmarks (468 points)

### Used for
- Hair positioning
- Head scaling
- Face tracking

### Face Shape Detection (ML Module)
**Input:**
- Landmark distances
- Face ratios (width, height, jawline)

**Output:**
- Face shape category:
  - Round
  - Oval
  - Square
  - Heart
  - Diamond

**Model Type (Simple & Enough):**
- Logistic Regression / SVM (pre-trained, bundled locally)

### Hairstyle Overlay System
**Asset Strategy**
- Hairstyles collected from:
  - Free-license sources
  - AI-generated assets
- Format:
  - Transparent PNG
  - Front-facing
  - No face

**Overlay Logic**
- Position hair using:
  - Forehead landmarks
  - Ear landmarks
- Resize based on face width
- Rotate based on head tilt

**Hair Color Customization**
- Base hair asset (neutral color)
- Dynamic recoloring using:
  - Ai Photocraft filters
  - Hue shifting
- Benefits:
  - ✔ Infinite colors
  - ✔ Minimal assets

## Recommendation System
The recommendation system uses rule-based logic:
- Recommend styles compatible with face shape
- Boost styles rated 5 stars
- Block styles rated 1-2 stars
- Suggest repeating previous successful styles

### Inputs
- Gender
- Face shape
- Selected styles
- Past ratings

### Logic Rules
- **IF** returning customer AND last rating >= 4
  - → Ask to repeat same hairstyle
- **IF** face shape == "round"
  - → Avoid very short styles
- **IF** rating == 5
  - → Boost style priority
- **IF** rating <= 2
  - → Block style for that customer

## Database Design

- **Customer Table**: `faceId`, `gender`, `preferences`, `visit history`
- **Hairstyle Table**: `styleId`, `name`, `gender type`, `asset path`
- **Rating Table**: `customerId`, `styleId`, `stars`, `date`

### Data Structures

**Customer Table:**
```json
{
  "customerId": "C001",
  "faceId": "hash",
  "gender": "male",
  "favoriteStyles": ["S12"],
  "blockedStyles": ["S03"],
  "visitHistory": []
}
```

**Hair Style Table:**
```json
{
  "styleId": "S12",
  "name": "Classic Fade",
  "genderType": "male",
  "compatibleFaceShapes": ["oval", "square"],
  "assetPath": "/assets/hair/male/fade.png"
}
```

**Rating Table:**
```json
{
  "customerId": "C001",
  "styleId": "S12",
  "stars": 5,
  "date": "2025-01-12"
}
```

## Folder Structure
```text
hair-salon-app/
│
├── frontend/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── App.jsx
│
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   └── server.js
│
├── ai/
│   ├── mediapipe/
│   ├── face-shape-model/
│   └── overlay-engine/
│
├── assets/
│   └── hair/
│
├── database/
│   └── local.db
│
└── docs/
```

## Development Phases

### Phase 1 - MVP
- Camera + MediaPipe
- Hair overlay
- Gender selection
- Rule-based recommendation
- Local DB
- Rating system

### Phase 2 - Enhancement
- AI-generated assets
- Face similarity check
- Stylist dashboard
- Before / after comparison

## Conclusion
This system combines computer vision, artificial intelligence, and user-centered design to enhance the hair salon experience while remaining practical and offline-capable.

## User Stories

**US-01: Gender Selection**
As a customer, I want to select my gender (male or female) so that the system shows hairstyles relevant to me.

**US-02: Camera Face Detection**
As a customer, I want the system to detect my face using the laptop camera so that hairstyles can be aligned correctly to my head.

**US-03: Face Shape Analysis**
As a customer, I want the system to automatically detect my face shape so that I can receive suitable hairstyle recommendations.

**US-04: Hairstyle Preview**
As a customer, I want to preview different hairstyles in real time on my face so that I can imagine how I will look after the haircut.

**US-05: Hair Color Customization**
As a customer, I want to customize the hair color of the selected hairstyle so that I can preview different color options.

**US-06: Unisex Hairstyles**
As a customer, I want to see unisex hairstyle options so that I am not limited by gender-specific styles.

**US-07: AI Hairstyle Recommendation**
As a customer, I want the system to recommend hairstyles based on my face shape and history so that I can easily choose a suitable style.

**US-08: Hairstyle Confirmation**
As a customer, I want to confirm my selected hairstyle so that the hair stylist can follow it during the haircut.

**US-09: Returning Customer Recognition**
As a returning customer, I want the system to recognize me so that it can suggest my previous successful hairstyle.

**US-10: Post-Cut Rating**
As a customer, I want to rate my haircut from 1 to 5 stars so that the system can learn my preferences.

**US-11: Recommendation Based on Ratings**
As a customer, I want the system to recommend hairstyles I rated highly and avoid those I disliked.

**US-12: Customer History Storage**
As a customer, I want my haircut history to be stored locally so that future visits are faster and more personalized.

**US-13: Offline Usage**
As a salon owner, I want the system to work offline so that it can be used without internet access.

**US-14: Hairstylist View**
As a hairstylist, I want to see the customer's selected hairstyle so that I can accurately perform the haircut.

**US-15: System Data Security**
As a salon owner, I want customer data to be stored locally so that privacy is maintained.