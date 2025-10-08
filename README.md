# EduSecure AI - Fraud Detection for Education Loans

A hackathon-ready web application built with Next.js, TailwindCSS, Framer Motion, and Recharts that demonstrates AI-powered behavioral analytics for detecting fraudulent education loan applications.

## 🚀 Features

### Student Loan Application Portal
- **Clean, minimal form** with fields: Name, Email, Course, Loan Amount, College, PAN, Document Upload
- **Live behavioral tracking** with real-time signals:
  - Typing speed monitoring
  - Hesitation time analysis
  - Device consistency checks
  - Form completion patterns
- **AI Analysis Simulation** with loading animations and result screens
- **Fraud Risk Assessment** with visual indicators

### Loan Officer Dashboard
- **Comprehensive applicant table** with mock data
- **Color-coded fraud risk badges**: 🟢 Low (<30%), 🟡 Medium (30–70%), 🔴 High (>70%)
- **Interactive fraud analysis modal** with:
  - Fraud score gauge visualization (Recharts)
  - Risk factor breakdown
  - Behavioral analysis charts
  - Approve/Reject functionality

### Technical Features
- **Responsive design** with TailwindCSS
- **Smooth animations** powered by Framer Motion
- **Interactive charts** using Recharts
- **Modern UI/UX** with hover effects and loading states
- **TypeScript** for type safety
- **Component-based architecture**

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: TailwindCSS
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Icons**: Lucide React
- **Build Tool**: Next.js built-in bundler

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd edusecure-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 Usage

### Student Portal
1. Navigate to the **Student Portal** tab
2. Fill out the loan application form
3. Watch the **Live Behavioral Tracking** panel for real-time signals
4. Submit the application to see AI analysis simulation
5. View the fraud risk assessment results

### Officer Dashboard
1. Switch to the **Officer Dashboard** tab
2. Browse through applicant applications
3. Use search and filter options
4. Click on any application to view detailed fraud analysis
5. Use the modal to approve or reject applications

## 🎨 Design System

- **Primary Color**: #2F80ED (Blue)
- **Background**: #f9fafb (Light Gray)
- **Success**: #10b981 (Green)
- **Warning**: #f59e0b (Yellow)
- **Error**: #ef4444 (Red)

## 📱 Responsive Design

The application is fully responsive and works seamlessly across:
- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (320px - 767px)

## 🔧 Development

### Project Structure
```
├── components/          # React components
│   ├── Navbar.tsx      # Navigation component
│   ├── Footer.tsx      # Footer component
│   ├── StudentPortal.tsx # Main student interface
│   ├── StudentForm.tsx # Application form
│   ├── BehaviorPanel.tsx # Live tracking panel
│   ├── ResultCard.tsx  # Analysis results
│   ├── OfficerDashboard.tsx # Officer interface
│   └── FraudModal.tsx  # Detailed fraud analysis
├── pages/              # Next.js pages
├── styles/            # Global styles
└── public/            # Static assets
```

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🚀 Deployment

The application can be deployed to any platform that supports Next.js:

- **Vercel** (recommended)
- **Netlify**
- **AWS Amplify**
- **Railway**
- **Heroku**

## 🔒 Security Features

- **Behavioral Analytics**: Monitors typing patterns, device consistency, and form completion behavior
- **Fraud Detection**: AI-powered risk assessment based on multiple behavioral signals
- **Real-time Monitoring**: Live tracking of user interactions during form completion
- **Risk Scoring**: Comprehensive fraud risk calculation with visual indicators

## 📊 Mock Data

The application includes realistic mock data for:
- Student applications with varying fraud risk levels
- Behavioral tracking signals
- Risk factor breakdowns
- Historical application data

## 🎭 Animations

- **Page transitions** with Framer Motion
- **Loading animations** with custom spinners
- **Hover effects** on interactive elements
- **Smooth chart animations** with Recharts
- **Modal transitions** with backdrop blur

## 🤝 Contributing

This is a hackathon project demonstrating modern web development practices. Feel free to fork and extend with additional features like:
- Real backend integration
- Advanced fraud detection algorithms
- User authentication
- Database integration
- API endpoints

## 📄 License

This project is created for educational and demonstration purposes.

---

**🔒 Powered by Behavioral Analytics & AI**
