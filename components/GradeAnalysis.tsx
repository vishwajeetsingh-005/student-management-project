import React, { useState } from 'react';
import { Student } from '../types';
import { analyzeGrades } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { BrainCircuit, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface GradeAnalysisProps {
  students: Student[];
}

const GradeAnalysis: React.FC<GradeAnalysisProps> = ({ students }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Prepare chart data: Average score per subject across all students
  const subjectScores: Record<string, { total: number; count: number }> = {};
  
  students.forEach(student => {
    student.recentGrades.forEach(grade => {
        if (!subjectScores[grade.subject]) {
            subjectScores[grade.subject] = { total: 0, count: 0 };
        }
        subjectScores[grade.subject].total += grade.score;
        subjectScores[grade.subject].count += 1;
    });
  });

  const chartData = Object.entries(subjectScores).map(([subject, data]) => ({
    subject,
    average: Math.round(data.total / data.count)
  }));

  const handleAnalyze = async () => {
    setLoading(true);
    try {
        const result = await analyzeGrades(students);
        setAnalysis(result);
    } catch (e) {
        setAnalysis("Failed to generate analysis. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-start">
        <div>
             <h2 className="text-3xl font-bold text-gray-800">Grade Analysis</h2>
             <p className="text-gray-500 mt-1">Class performance metrics and AI insights.</p>
        </div>
        <button
            onClick={handleAnalyze}
            disabled={loading || students.length === 0}
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
        >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <BrainCircuit className="w-5 h-5" />}
            {loading ? 'Analyzing...' : 'Generate AI Insights'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
        {/* Chart Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Class Average by Subject</h3>
            {chartData.length > 0 ? (
                <div className="flex-1 min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="subject" tickLine={false} axisLine={false} />
                            <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
                            <Tooltip 
                                cursor={{fill: '#f1f5f9'}}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar dataKey="average" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <div className="flex-1 flex items-center justify-center text-gray-400">
                    No grade data available.
                </div>
            )}
        </div>

        {/* AI Output Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-indigo-500" />
                AI Performance Report
            </h3>
            <div className="flex-1 overflow-y-auto bg-gray-50 rounded-lg p-4 border border-gray-100">
                {analysis ? (
                    <div className="prose prose-sm prose-indigo max-w-none">
                        <ReactMarkdown>{analysis}</ReactMarkdown>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center p-4">
                        <p className="mb-2">No analysis generated yet.</p>
                        <p className="text-xs">Click the "Generate AI Insights" button to have Gemini analyze student grades and attendance patterns.</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default GradeAnalysis;
