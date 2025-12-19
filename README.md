# Employee Attendance Dashboard

A React-based web application dashboard for reviewing and managing employee attendance data from Google Sheets.

## Features

- **Data Integration**: Reads attendance data directly from Google Sheets
- **Employee Cards**: Displays aggregated attendance metrics for each employee
- **Filtering**: Filter employees by ID, absences, and month
- **Comments**: Add and save comments on employee cards (stored in Google Sheets)
- **Data Visualization**: Interactive chart showing attendance overview
- **Responsive Design**: Works on desktop and mobile devices

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn
- Google Account with access to Google Sheets
- Google Sheet with attendance data (see data format below)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up Google Sheets integration (see `GOOGLE_SHEETS_SETUP.md` for detailed instructions)

3. Update `src/services/googleSheetsService.js` with your Google Apps Script URL

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to the URL shown in the terminal (usually `http://localhost:5173`)

### Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the app for production
- `npm run preview` - Preview the production build locally

## Project Structure

```
web-app-dashboard/
├── public/
├── src/
│   ├── components/
│   │   ├── EmployeeCard.jsx      # Employee card component
│   │   ├── EmployeeCard.css
│   │   ├── FilterPanel.jsx        # Filter panel component
│   │   ├── FilterPanel.css
│   │   ├── AttendanceChart.jsx    # Chart component
│   │   └── AttendanceChart.css
│   ├── services/
│   │   └── googleSheetsService.js # Google Sheets API integration
│   ├── utils/
│   │   └── dataAggregation.js     # Data processing utilities
│   ├── App.jsx                    # Main App component
│   ├── App.css                    # App styles
│   ├── main.jsx                   # Application entry point
│   └── index.css                  # Global styles
├── index.html                     # HTML template
├── vite.config.js                 # Vite configuration
├── package.json                   # Project dependencies
└── GOOGLE_SHEETS_SETUP.md         # Google Sheets setup guide
```

## Data Format

Your Google Sheet should have the following columns:
- `employee_id` - Employee identifier
- `weekly_distinct_i` (or `weekly_distinct_`) - Weekly distinct instances
- `absences` - Number of absences
- `badge_week_nur` (or `badge_week_n`) - Badge week number
- `badge_month_nf` (or `badge_month_n`) - Badge month number
- `badge_year` - Year

## Google Sheets Setup

See `GOOGLE_SHEETS_SETUP.md` for detailed instructions on:
- Creating a Google Apps Script web app
- Deploying the script
- Configuring the React app to connect to your sheet

## Assignment Requirements

This dashboard fulfills all requirements from the Tech Ops App Take Home assignment:
- ✅ Web App Interface: Single-page web app displaying attendance data
- ✅ Filter Ability: Filter by employee ID, absences, and month
- ✅ Employee Data Cards: Cards showing aggregated metrics (absences, attendance rate, weeks, etc.)
- ✅ Commenting Feature: Save comments on employee cards (stored in Google Sheets)
- ✅ Data Storage: All data stored in Google Sheets (no external databases)
- ✅ Data Visualization: Chart showing attendance overview

## Technologies Used

- React 18
- Vite
- Recharts (for data visualization)
- Axios (for API calls)
- Google Apps Script (for Google Sheets integration)

