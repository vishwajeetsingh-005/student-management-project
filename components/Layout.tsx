import React from 'react';
import { AppView } from '../types';
import { LayoutDashboard, Users, GraduationCap, FileText, MessageSquare, Menu } from 'lucide-react';

interface LayoutProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, setCurrentView, children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: AppView.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: AppView.STUDENTS, label: 'Student Directory', icon: Users },
    { id: AppView.GRADES, label: 'Grade Analysis', icon: GraduationCap },
    { id: AppView.REPORTS, label: 'Reports & Memos', icon: FileText },
    { id: AppView.ASSISTANT, label: 'AI Assistant', icon: MessageSquare },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white border-r border-gray-200">
        <div className="p-6">
            <h1 className="text-2xl font-bold flex items-center gap-2">
                <span className="text-blue-400">Edu</span>Mind AI
            </h1>
            <p className="text-xs text-slate-400 mt-1">Admin Dashboard</p>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                currentView === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold">A</div>
                <div className="text-sm">
                    <p className="font-medium">Admin User</p>
                    <p className="text-xs text-slate-400">School Admin</p>
                </div>
            </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="md:hidden flex items-center justify-between p-4 bg-slate-900 text-white">
             <h1 className="text-xl font-bold">EduMind AI</h1>
             <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                <Menu className="w-6 h-6" />
             </button>
        </header>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
            <div className="md:hidden absolute top-16 left-0 w-full bg-slate-800 text-white z-50 p-4 shadow-xl">
                 <nav className="space-y-2">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                          setCurrentView(item.id);
                          setIsMobileMenuOpen(false);
                      }}
                      className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg ${
                        currentView === item.id ? 'bg-blue-600' : 'hover:bg-slate-700'
                      }`}
                    >
                      <item.icon className="w-5 h-5 mr-3" />
                      {item.label}
                    </button>
                  ))}
                </nav>
            </div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-4 md:p-8 relative">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
