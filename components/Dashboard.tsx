import React from 'react';
import { Student } from '../types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Users, AlertCircle, CheckCircle, GraduationCap, BarChart3 } from 'lucide-react';

interface DashboardProps {
  students: Student[];
}

const Dashboard: React.FC<DashboardProps> = ({ students }) => {
  const totalStudents = students.length;
  const atRiskStudents = students.filter(s => s.status === 'At Risk').length;
  const activeStudents = students.filter(s => s.status === 'Active').length;
  const avgAttendance = students.reduce((acc, s) => acc + s.attendanceRate, 0) / (totalStudents || 1);

  // Calculate Avg Grade as Letter
  const allGrades = students.flatMap(s => s.recentGrades.map(g => g.score));
  const avgScore = allGrades.length ? allGrades.reduce((a, b) => a + b, 0) / allGrades.length : 0;
  
  const getLetterGrade = (score: number) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };
  
  const avgLetterGrade = getLetterGrade(avgScore);

  const stats = [
    { 
        label: 'Total Students', 
        value: totalStudents.toString(), 
        icon: Users, 
        color: 'text-blue-600',
        bg: 'bg-blue-50'
    },
    { 
        label: 'Avg Attendance', 
        value: `${avgAttendance.toFixed(1)}%`, 
        icon: CheckCircle, 
        color: 'text-green-600',
        bg: 'bg-green-50'
    },
    { 
        label: 'At Risk Students', 
        value: atRiskStudents.toString(), 
        icon: AlertCircle, 
        color: 'text-red-600',
        bg: 'bg-red-50'
    },
    { 
        label: 'Class Avg Grade', 
        value: avgLetterGrade, 
        icon: GraduationCap, 
        color: 'text-purple-600',
        bg: 'bg-purple-50'
    },
  ];

  const statusData = [
    { name: 'Active', value: activeStudents, color: '#10b981' }, // emerald-500
    { name: 'At Risk', value: atRiskStudents, color: '#ef4444' }, // red-500
    { name: 'Other', value: totalStudents - activeStudents - atRiskStudents, color: '#64748b' }, // slate-500
  ];

  // Calculate grade distribution (simple average per student)
  const gradeDistribution = students.map(s => {
    const avg = s.recentGrades.length > 0 
        ? s.recentGrades.reduce((a, b) => a + b.score, 0) / s.recentGrades.length
        : 0;
    return { name: s.name, avg };
  }).sort((a, b) => b.avg - a.avg).slice(0, 5); // Top 5

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Overview</h2>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 transition hover:shadow-md">
            <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
              <h3 className="text-xl font-bold text-gray-900">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-500" />
                Student Status
            </h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={statusData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {statusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 text-sm text-gray-500 mt-2">
                {statusData.map((d) => (
                    <div key={d.name} className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }}></div>
                        {d.name} ({d.value})
                    </div>
                ))}
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                 <GraduationCap className="w-5 h-5 mr-2 text-purple-500" />
                 Top Performers
            </h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={gradeDistribution} layout="vertical">
                         <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} hide />
                        <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                        <Tooltip />
                        <Bar dataKey="avg" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;