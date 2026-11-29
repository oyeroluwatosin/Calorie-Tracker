# NutriTrack 🥗

> A lightweight, modern, responsive Calorie and Macronutrient Tracker built with pure vanilla HTML, CSS, and JavaScript. Zero external frameworks, zero CSS variables, zero backend dependencies — powered entirely by browser `localStorage`.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![LocalStorage](https://img.shields.io/badge/Storage-LocalStorage-success?style=for-the-badge)

---

## ✨ Features

- **📊 Dynamic Calorie & Macro Dashboard**:
  - Real-time SVG circular gauge showing consumed calories, remaining budget, and surplus warnings.
  - Granular macronutrient breakdown (Protein, Carbohydrates, Fats) with progress indicators and goal percentages.

- **🍽️ Categorized Meal Logging**:
  - Group food entries into **Breakfast**, **Lunch**, **Dinner**, and **Snacks**.
  - Log calories, macronutrients (g), serving sizes, and meal times.
  - Subtotals calculated automatically for each meal.
  - In-place edit and delete capabilities for all logged entries.

- **⚡ 1-Click Quick Favorites**:
  - Instant logging chips for common healthy staples (Oatmeal, Eggs, Grilled Chicken, Rice, Salmon, Greek Yogurt, Avocado, Protein Shake, etc.).

- **💧 Interactive Water Tracker**:
  - Visual daily water counter (250ml per glass).
  - Tap any cup to set or increment/decrement with quick controls.

- **📅 Calendar Navigation & 7-Day History Chart**:
  - Navigate seamlessly between days using previous/next buttons, a calendar picker, or a "Today" shortcut.
  - Interactive 7-day calorie bar chart comparing daily intake against your target calorie threshold.
  - Click on any bar in the chart to jump directly to that date's logs.

- **💾 100% Persistent & Client-Side**:
  - All logs and settings persist across browser sessions using `localStorage`.
  - Built-in **JSON Export & Import** allowing you to backup and restore your logs anytime.
  - Goal configuration for custom calories, macros, and water targets.

- **🎨 Pure Vanilla Architecture**:
  - No CSS frameworks (no Tailwind, Bootstrap, etc.).
  - No CSS variables (all raw CSS values).
  - No external JavaScript libraries (no React, Chart.js, Lodash, etc.).
  - No server or database required.

---

## 📁 Project Structure

```text
First Project for Bootcamp/
├── index.html       # Application markup, SVG circular dials, modal dialogues
├── style.css        # Clean, responsive vanilla CSS styling
├── app.js           # State management, data persistence, and UI rendering
└── README.md        # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

No build tools, package managers, or local servers are required! All you need is a modern web browser (Chrome, Firefox, Safari, Edge).

### Installation & Running

1. **Clone the repository**:
   ```bash
   git clone https://github.com/oyeroluwatosin/Calorie-Tracker.git
   ```

2. **Open the project**:
   - Navigate into the directory:
     ```bash
     cd Calorie-Tracker
     ```
   - Double-click `index.html` or open it with your browser:
     ```bash
     start index.html   # On Windows
     open index.html    # On macOS
     xdg-open index.html # On Linux
     ```

---

## 🛠️ Tech Stack

- **HTML5**: Semantic tags, SVG gauges, and modal templates.
- **CSS3**: Responsive flexbox and grid layouts, keyframe animations, zero CSS variables.
- **JavaScript (ES6+)**: Modular IIFE architecture, pure DOM manipulation, and `localStorage` API.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
