import React, { useState } from 'react';
import { generateReport } from '../services/geminiService';
import { FileText, Send, Copy, Check, Loader2, Zap, ClipboardList, Clock, UserX } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Template {
  name: string;
  topic: string;
  details: string;
  audience: string;
}

const TEMPLATES: Template[] = [
  {
    name: "Task C: Attendance Summary",
    topic: "Weekly Attendance Summary - 10th Grade",
    details: "3 students were absent on Tuesday and 1 student was late on Friday. Overall improvement in 10th grade engagement noticed in other days.",
    audience: "Principal"
  },
  {
    name: "Parent Grade Warning",
    topic: "Urgent: Academic Performance Update",
    details: "Student has fallen below 70% in Math. Requesting a meeting to discuss support strategies.",
    audience: "Parents"
  },
  {
    name: "Staff Meeting Minutes",
    topic: "Faculty Sync: Q3 Planning",
    details: "Discussed new AI integration tools, updated enrollment deadlines, and scheduled the upcoming spring fair.",
    audience: "Staff Faculty"
  }
];

const ReportGenerator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [details, setDetails] = useState('');
  const [audience, setAudience] = useState('Principal');
  const [report, setReport] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!topic || !details) return;
    
    setIsGenerating(true);
    setReport('');
    try {
        const result = await generateReport(topic, details, audience);
        setReport(result);
    } catch (err) {
        setReport("Error generating report. Please check API configuration.");
    } finally {
        setIsGenerating(false);
    }
  };

  const applyTemplate = (t: Template) => {
    setTopic(t.topic);
    setDetails(t.details);
    setAudience(t.audience);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper to extract stats from details if it's the attendance template
  const isAttendanceReport = topic.toLowerCase().includes('attendance');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
       <div className="flex justify-between items-end">
            <div>
                <h2 className="text-3xl font-bold text-gray-800">Report Generator</h2>
                <p className="text-gray-500 mt-1">Draft official memos, emails, and summaries instantly.</p>
            </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Sidebar Controls */}
            <div className="lg:col-span-4 space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Zap className="w-4 h-4" />
                        Quick Templates
                    </h3>
                    <div className="space-y-2">
                        {TEMPLATES.map((t, idx) => (
                            <button
                                key={idx}
                                onClick={() => applyTemplate(t)}
                                className="w-full text-left p-3 rounded-lg border border-gray-100 hover:border-blue-300 hover:bg-blue-50 transition text-sm font-medium text-gray-700"
                            >
                                {t.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <form onSubmit={handleGenerate} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                            <input 
                                type="text"
                                placeholder="e.g., Weekly Attendance Summary"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                value={topic}
                                onChange={e => setTopic(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Audience</label>
                             <select 
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                value={audience}
                                onChange={e => setAudience(e.target.value)}
                             >
                                <option>Principal</option>
                                <option>Parents</option>
                                <option>Students</option>
                                <option>Staff Faculty</option>
                             </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Key Details & Notes</label>
                            <textarea 
                                rows={5}
                                placeholder="Add specific data points..."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                                value={details}
                                onChange={e => setDetails(e.target.value)}
                                required
                            />
                        </div>

                        <button 
                            type="submit"
                            disabled={isGenerating}
                            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-70 transition font-bold"
                        >
                            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                            {isGenerating ? 'Drafting...' : 'Generate AI Report'}
                        </button>
                    </form>
                </div>
            </div>

            {/* Document Preview */}
            <div className="lg:col-span-8">
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 flex flex-col min-h-[700px]">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
                        <div className="flex items-center gap-2 text-gray-500 font-medium text-sm">
                            <FileText className="w-4 h-4" />
                            Document Preview
                        </div>
                        {report && (
                            <button 
                                onClick={copyToClipboard}
                                className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded-md hover:bg-blue-50 transition border border-blue-100"
                            >
                                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                {copied ? 'Copied to Clipboard' : 'Copy Content'}
                            </button>
                        )}
                    </div>
                    
                    <div className="flex-1 p-8 md:p-12 overflow-y-auto bg-slate-50">
                        {report ? (
                            <div className="max-w-2xl mx-auto bg-white shadow-xl rounded-lg border border-gray-200 p-8">
                                {/* Formal Memo Header */}
                                <div className="flex items-center border-b-2 border-blue-600 pb-4 mb-6">
                                    <FileText className="text-blue-600 mr-2" size={28} />
                                    <h2 className="text-2xl font-black uppercase tracking-tighter text-gray-900">Internal Memo</h2>
                                </div>

                                <div className="grid grid-cols-[80px_1fr] gap-y-1 mb-8 text-sm text-gray-700 border-b pb-6">
                                    <span className="font-bold uppercase text-gray-400">To:</span>
                                    <span className="font-semibold">{audience} Office</span>
                                    
                                    <span className="font-bold uppercase text-gray-400">From:</span>
                                    <span className="font-semibold">EduMind AI Assistant</span>
                                    
                                    <span className="font-bold uppercase text-gray-400">Subject:</span>
                                    <span className="font-bold text-gray-900">{topic}</span>
                                    
                                    <span className="font-bold uppercase text-gray-400">Date:</span>
                                    <span className="font-semibold">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                </div>

                                {/* Task C Visualization if applicable */}
                                {isAttendanceReport && (
                                    <div className="grid grid-cols-2 gap-4 mb-8">
                                        <div className="flex items-center p-4 border rounded-xl bg-red-50 border-red-100">
                                            <div className="p-2 bg-red-100 rounded-lg mr-4">
                                                <UserX className="text-red-600 w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-red-800 uppercase tracking-wider">Total Absences</p>
                                                <p className="text-2xl font-black text-red-900">3</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center p-4 border rounded-xl bg-amber-50 border-amber-100">
                                            <div className="p-2 bg-amber-100 rounded-lg mr-4">
                                                <Clock className="text-amber-600 w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-amber-800 uppercase tracking-wider">Total Late</p>
                                                <p className="text-2xl font-black text-amber-900">1</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <article className="prose prose-slate prose-blue max-w-none prose-p:leading-relaxed prose-headings:text-gray-900">
                                    <ReactMarkdown>{report}</ReactMarkdown>
                                </article>

                                <div className="mt-12 pt-6 border-t text-[10px] text-gray-400 text-center font-medium uppercase tracking-widest">
                                    Digital Record • Generated by EduMind AI System
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                                <div className="p-6 bg-white rounded-full shadow-sm">
                                    <ClipboardList className="w-12 h-12 text-blue-200" />
                                </div>
                                <div className="text-center">
                                    <p className="font-bold text-gray-500">Ready to Draft</p>
                                    <p className="text-sm max-w-[240px]">Select a template or fill out the form to generate a professional school report.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
       </div>
    </div>
  );
};

export default ReportGenerator;
