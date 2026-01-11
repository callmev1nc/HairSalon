Smart Hair Salon Visualization & Recommendation System
======================================================

Project Overview
----------------

### Project Name

💇 Smart Hair Salon Visualization & Recommendation System

### Platform

Local desktop application (Laptop-based, **offline-first**)

### Purpose

To allow customers to:

-   Preview hairstyles and colors in real time using a laptop camera

-   Receive hairstyle recommendations based on face shape, confidence level, and history

-   Compare styles before deciding

-   Save preferences, ratings, and visit history locally

* * * * *

Core UX & Design Principles
---------------------------

### 🎨 Application Theme

-   Default **white (light) theme**

-   Goals:

    -   Elegant, premium salon appearance

    -   High contrast for hairstyle overlays

    -   Clean and modern UI

-   Design characteristics:

    -   Minimalist layout

    -   Rounded cards and buttons

    -   Soft shadows

    -   Neutral accent colors (gray, beige, soft gold)

> Dark mode may be added as an optional enhancement.

* * * * *

### 🔁 Flexible & Forgiving User Flow

-   Users can **change gender selection at any time**

-   A visible **"Back / Change Gender"** button is always available

-   Changing gender:

    -   Resets hairstyle list

    -   Resets recommendations

    -   Prevents mismatched previews

* * * * *

System Objectives
-----------------

### 👨‍💻 Frontend Developer

-   White-theme UI / UX

-   Camera integration

-   Real-time hairstyle overlay

-   Hairstyle comparison mode

-   Gender reselection flow

-   Hairstyle browsing using real images (not icons)

-   Confidence & rating input UI

### 🧠 AI / Computer Vision Engineer

-   MediaPipe face detection

-   Facial landmark extraction

-   Face-shape ML classification

-   Hair overlay alignment & realism

-   Lighting and color matching

### 🖥️ Backend Developer

-   Rule-based recommendation engine

-   Hairstyle filtering logic

-   Customer history logic

-   Stylist explanation output

### 🗄️ Database Engineer

-   Local database design

-   Customer history & ratings

-   Hairstyle metadata

-   Offline-first data handling

### 🧪 QA / Integration

-   Accuracy testing

-   Edge case handling (lighting, glasses, hats)

-   Performance testing on low-end laptops

* * * * *

Technology Stack
----------------

-   **Frontend**: React / Electron

-   **Backend**: Node.js + Express

-   **Face Detection**: MediaPipe

-   **Face Shape Detection**: ML (SVM / Logistic Regression)

-   **Recommendation AI**: Rule-based system

-   **Database**: SQLite / Local MongoDB

-   **Assets**:

    -   Free-license hair overlays

    -   AI-generated assets

    -   Google Images used as **reference only**

* * * * *

System Architecture
-------------------

`Camera
 → MediaPipe
 → Face Landmarks
 → Face Shape ML Module
 → Rule-Based Recommendation Engine
 → Hairstyle Overlay Engine
 → Rating / Confidence Feedback
 → Local Database`

* * * * *

Hairstyle Selection System
--------------------------

### Hairstyle Browsing (Improved Realism)

-   Hairstyles displayed using **real hairstyle reference images**

-   Google Images--style grid layout

-   No icon-based representations

-   Benefits:

    -   Better user understanding

    -   Higher confidence in decisions

    -   More realistic expectations

> ⚠️ Google Images are used only for reference.\
> Final in-app assets must be royalty-free or custom-made.

* * * * *

### Gender Categories

-   Male

-   Female

-   Unisex

-   User can switch categories anytime

* * * * *

Hair Assets Directory
---------------------

`assets/hair/
├── male/
├── female/
└── unisex/`

### Asset Requirements

1.  PNG with transparent background

2.  Front-facing orientation

3.  Hair only (no face)

4.  Minimum 512×512 resolution

5.  Neutral/dark base color (for recoloring)

* * * * *

Hairstyle Overlay System (Advanced)
-----------------------------------

### Overlay Accuracy Improvements

-   Dynamic hairline masking using forehead landmarks

-   Side anchoring using ear landmarks

-   Head tilt rotation

-   Depth illusion using:

    -   Soft shadow under hair

    -   Slight blur near temples

### Lighting & Color Matching

-   Sample average face brightness

-   Adjust:

    -   Hair brightness

    -   Contrast

    -   Saturation

-   Result:

    -   Hair blends naturally with face and environment

* * * * *

Hair Color Customization
------------------------

-   Neutral base hair assets

-   Dynamic recoloring using:

    -   Hue shifting

    -   AI photo filters

-   Benefits:

    -   Infinite color options

    -   Minimal asset storage

* * * * *

Hairstyle Metadata System (NEW)
-------------------------------

Each hairstyle includes metadata for smarter recommendations:

`{
  "styleId": "S12",
  "length": "short",
  "volume": "high",
  "foreheadCoverage": "low",
  "maintenanceLevel": "medium",
  "formality": "casual",
  "compatibleFaceShapes": ["oval", "square"]
}`

* * * * *

Recommendation System
---------------------

### Inputs

-   Gender

-   Face shape

-   Hairstyle metadata

-   Past ratings

-   Confidence feedback

### Rule Examples

-   **IF** returning customer AND last rating ≥ 4\
    → Suggest same hairstyle

-   **IF** face shape == "round"\
    → Avoid very short styles

-   **IF** rating == 5\
    → Boost priority

-   **IF** rating ≤ 2\
    → Block style

-   **IF** confidence score ≥ 4\
    → Increase future recommendation weight

* * * * *

Smart Comparison Mode (NEW)
---------------------------

-   Side-by-side hairstyle comparison

-   Same face, same lighting

-   Toggle:

    -   Style A vs Style B

    -   Before vs After

-   Helps users decide between similar cuts

* * * * *

Hairstylist Assistance Mode (NEW)
---------------------------------

-   Dedicated stylist view showing:

    -   Detected face shape

    -   Recommended styles

    -   Customer history

    -   AI explanation

Example:

> "Recommended because it elongates a round face and was rated 5★ previously."

* * * * *

Customer Feedback System
------------------------

### Post-Preview Feedback

-   Rating: ⭐ 1--5

-   Confidence level: 1--5

### Why Confidence Matters

-   Confidence ≠ satisfaction

-   Improves long-term personalization

* * * * *

Edge Case Handling & UX Messages
--------------------------------

Handled scenarios:

-   Glasses

-   Hats

-   Beards

-   Poor lighting

-   Partial face visibility

Example UX message:

> "Please face the camera directly for better accuracy."

* * * * *

Performance Optimization
------------------------

-   MediaPipe models cached locally

-   Lazy loading of hairstyle assets

-   Reduced FPS when face is stable

-   Optimized for low-end laptops

* * * * *

Privacy, Ethics & Security
--------------------------

-   All face data stored **locally**

-   No cloud uploads

-   No biometric sharing

-   User consent notice required

-   Image licensing respected

* * * * *

Database Design
---------------

### Tables

-   Customer

-   Hairstyle (with metadata)

-   Rating

-   Confidence Feedback

* * * * *

Development Phases
------------------

### Phase 1 -- MVP

-   White-theme UI

-   Camera + MediaPipe

-   Hairstyle overlay

-   Gender selection + reselection

-   Hairstyle browsing (real images)

-   Rule-based recommendation

-   Local database

-   Rating + confidence feedback

### Phase 2 -- Enhancement

-   AI-generated assets

-   Hairstyle comparison mode

-   Hairstylist dashboard

-   Lighting-aware overlays

-   Before / after export

-   Optional dark mode

* * * * *

Conclusion
----------

This system combines **computer vision**, **AI**, and **human-centered design** to deliver a realistic, privacy-respecting, offline-capable smart salon experience. The focus on realism, flexibility, and stylist collaboration makes it suitable for both academic and real-world deployment.