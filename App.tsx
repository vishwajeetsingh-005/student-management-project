import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import StudentDirectory from './components/StudentDirectory';
import GradeAnalysis from './components/GradeAnalysis';
import ReportGenerator from './components/ReportGenerator';
import AssistantChat from './components/AssistantChat';
import { AppView, Student } from './types';

// Mock Initial Data
const INITIAL_STUDENTS: Student[] = [
  {
    id: '4402',
    name: 'Alex Johnson',
    gradeLevel: '10th',
    major: 'Science',
    status: 'Active',
    attendanceRate: 92,
    recentGrades: [{ subject: 'Math', score: 85 }, { subject: 'Science', score: 88 }]
  },
  {
    id: '9931',
    name: 'Maria Garcia',
    gradeLevel: '12th',
    major: 'Arts',
    status: 'Active',
    attendanceRate: 98,
    recentGrades: [{ subject: 'Math', score: 92 }, { subject: 'Art', score: 95 }]
  },
  {
    id: '2210',
    name: 'Sam Lee',
    gradeLevel: '11th',
    major: 'Math',
    status: 'At Risk',
    attendanceRate: 75,
    recentGrades: [{ subject: 'Math', score: 64 }, { subject: 'History', score: 70 }]
  }
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);

  // Render logic based on view
  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard students={students} />;
      case AppView.STUDENTS:
        return <StudentDirectory students={students} setStudents={setStudents} />;
      case AppView.GRADES:
        return <GradeAnalysis students={students} />;
      case AppView.REPORTS:
        return <ReportGenerator />;
      case AppView.ASSISTANT:
        return <AssistantChat />;
      default:
        return <Dashboard students={students} />;
    }
  };

  return (
    <Layout currentView={currentView} setCurrentView={setCurrentView}>
      {renderContent()}
    </Layout>
  );
};

export default App;
