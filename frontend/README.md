# EduSecure AI - Frontend Organization

This project has been reorganized to separate the Student Portal and Officer Dashboard into dedicated folders for better code organization and maintainability.

## 📁 Folder Structure

```
frontend/
├── student-portal/
│   ├── StudentPortalForm.tsx    # Main student portal component
│   └── index.tsx               # Student portal page wrapper
└── officer-dashboard/
    ├── OfficerDashboardMain.tsx # Main officer dashboard component
    └── index.tsx               # Officer dashboard page wrapper
```

## 🎯 Component Separation

### Student Portal (`frontend/student-portal/`)
- **StudentPortalForm.tsx**: Contains all student portal functionality
  - Application form with validation
  - Behavioral analytics panel
  - AI analysis simulation
  - Result modal with fraud detection outcomes
  - TypeScript interfaces for type safety

### Officer Dashboard (`frontend/officer-dashboard/`)
- **OfficerDashboardMain.tsx**: Contains all officer dashboard functionality
  - Analytics summary cards
  - Fraud risk distribution chart (Recharts)
  - Applicants table with sorting/filtering
  - Fraud detail modal with explainability
  - Approve/Reject functionality

## 🔗 Integration

The main pages (`pages/student-portal.tsx` and `pages/officer-dashboard.tsx`) now import from the organized frontend folders:

```typescript
// pages/student-portal.tsx
import StudentPortalForm from '../frontend/student-portal/StudentPortalForm'

// pages/officer-dashboard.tsx
import OfficerDashboardMain from '../frontend/officer-dashboard/OfficerDashboardMain'
```

## ✨ Benefits

1. **Code Separation**: Student and officer functionality is completely separated
2. **Maintainability**: Easier to find and modify specific features
3. **Scalability**: Each portal can be developed independently
4. **Type Safety**: TypeScript interfaces ensure data consistency
5. **Reusability**: Components can be easily reused or extended

## 🚀 Usage

The application works exactly the same as before, but now with better organization:

- **Homepage**: `http://localhost:3000`
- **Student Portal**: `http://localhost:3000/student-portal`
- **Officer Dashboard**: `http://localhost:3000/officer-dashboard`

All functionality remains identical, but the code is now properly organized and separated.
