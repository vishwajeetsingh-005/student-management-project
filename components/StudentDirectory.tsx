import React, { useState } from 'react';
import { Student } from '../types';
import { parseEnrollmentData } from '../services/geminiService';
import { Plus, Trash2, Search, Loader2, Save, X } from 'lucide-react';

interface StudentDirectoryProps {
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
}

const StudentDirectory: React.FC<StudentDirectoryProps> = ({ students, setStudents }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rawInput, setRawInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedPreview, setParsedPreview] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const handleProcess = async () => {
    if (!rawInput.trim()) return;
    setIsProcessing(true);
    try {
      const result = await parseEnrollmentData(rawInput);
      setParsedPreview(result);
    } catch (error) {
      console.error("Failed to parse", error);
      alert("Failed to process data via Gemini. Check console.");
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmAdd = () => {
    setStudents(prev => [...prev, ...parsedPreview]);
    setIsModalOpen(false);
    setRawInput('');
    setParsedPreview([]);
  };

  const removeStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.id.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h2 className="text-3xl font-bold text-gray-800">Student Directory</h2>
            <p className="text-gray-500 mt-1">Manage enrollments and profiles.</p>
        </div>
        <div className="flex gap-2">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                    type="text" 
                    placeholder="Search students..." 
                    className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
                <Plus className="w-4 h-4" />
                Enroll (AI)
            </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm font-medium">
                        <th className="px-6 py-4">ID</th>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Grade</th>
                        <th className="px-6 py-4">Major</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Attendance</th>
                        <th className="px-6 py-4">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filteredStudents.length === 0 ? (
                        <tr>
                            <td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                                No students found. Try enrolling some via AI!
                            </td>
                        </tr>
                    ) : (
                        filteredStudents.map(student => (
                            <tr key={student.id} className="hover:bg-gray-50 transition">
                                <td className="px-6 py-4 text-gray-600 font-mono text-sm">{student.id}</td>
                                <td className="px-6 py-4 font-medium text-gray-900">{student.name}</td>
                                <td className="px-6 py-4 text-gray-600">{student.gradeLevel}</td>
                                <td className="px-6 py-4 text-gray-600">{student.major || '-'}</td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        student.status === 'Active' ? 'bg-green-100 text-green-800' :
                                        student.status === 'At Risk' ? 'bg-red-100 text-red-800' :
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                        {student.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-gray-600">{student.attendanceRate}%</td>
                                <td className="px-6 py-4">
                                    <button 
                                        onClick={() => removeStudent(student.id)}
                                        className="text-red-400 hover:text-red-600 p-1 rounded-full hover:bg-red-50"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>

      {/* AI Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">AI Quick Enrollment</h3>
                        <p className="text-sm text-gray-500">Paste natural text (emails, memos, lists) to add students.</p>
                    </div>
                    <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="p-6 flex-1 overflow-auto">
                    {!parsedPreview.length ? (
                        <>
                            <textarea 
                                className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none font-mono text-sm"
                                placeholder={`Example:\n"Process the following enrollments:\nAlex Johnson, ID 4402, 10th Grade, Science.\nMaria Garcia, ID 9931, 12th Grade, Arts."`}
                                value={rawInput}
                                onChange={(e) => setRawInput(e.target.value)}
                            />
                            <div className="mt-4 flex justify-end">
                                <button 
                                    onClick={handleProcess}
                                    disabled={isProcessing || !rawInput.trim()}
                                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                                >
                                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                    {isProcessing ? 'Processing with Gemini...' : 'Analyze & Preview'}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="space-y-4">
                            <div className="bg-blue-50 p-4 rounded-lg text-blue-800 text-sm">
                                <strong>Success!</strong> Gemini parsed {parsedPreview.length} students. Review below before adding.
                            </div>
                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-2 text-left">Name</th>
                                            <th className="px-4 py-2 text-left">ID</th>
                                            <th className="px-4 py-2 text-left">Grade</th>
                                            <th className="px-4 py-2 text-left">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {parsedPreview.map((s, i) => (
                                            <tr key={i} className="border-t border-gray-100">
                                                <td className="px-4 py-2">{s.name}</td>
                                                <td className="px-4 py-2 font-mono">{s.id}</td>
                                                <td className="px-4 py-2">{s.gradeLevel}</td>
                                                <td className="px-4 py-2">{s.status}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button 
                                    onClick={() => setParsedPreview([])}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                >
                                    Back to Edit
                                </button>
                                <button 
                                    onClick={confirmAdd}
                                    className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
                                >
                                    <Save className="w-4 h-4" />
                                    Confirm Import
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default StudentDirectory;
