import React, { useState } from 'react';
import { BookOpen, Moon, Compass, GraduationCap, Github } from 'lucide-react';
import LectureDistiller from './components/LectureDistiller';
import MidnightMentor from './components/MidnightMentor';
import AssignmentNavigator from './components/AssignmentNavigator';
import { Feature } from './types';

const App: React.FC = () => {
  const [currentFeature, setCurrentFeature] = useState<Feature>(Feature.HOME);

  const renderFeature = () => {
    switch (currentFeature) {
      case Feature.DISTILLER:
        return <LectureDistiller />;
      case Feature.MENTOR:
        return <MidnightMentor />;
      case Feature.NAVIGATOR:
        return <AssignmentNavigator />;
      default:
        return <Home onViewChange={setCurrentFeature} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div 
              className="flex items-center gap-2 cursor-pointer group"
              onClick={() => setCurrentFeature(Feature.HOME)}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20 group-hover:scale-105 transition-transform">
                <GraduationCap className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">AIEdu</h1>
                <p className="text-[10px] text-slate-500 font-medium tracking-wider">CÂN MỌI DEADLINE</p>
              </div>
            </div>

            <nav className="hidden md:flex space-x-1">
              <NavButton 
                active={currentFeature === Feature.DISTILLER} 
                onClick={() => setCurrentFeature(Feature.DISTILLER)}
                icon={<BookOpen size={18} />}
                label="Lecture Distiller"
              />
              <NavButton 
                active={currentFeature === Feature.MENTOR} 
                onClick={() => setCurrentFeature(Feature.MENTOR)}
                icon={<Moon size={18} />}
                label="Midnight Mentor"
              />
              <NavButton 
                active={currentFeature === Feature.NAVIGATOR} 
                onClick={() => setCurrentFeature(Feature.NAVIGATOR)}
                icon={<Compass size={18} />}
                label="Assignment Navigator"
              />
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px]"></div>
        </div>
        
        {renderFeature()}
      </main>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-lg border-t border-slate-800 flex justify-around p-3 z-50 safe-area-bottom">
        <MobileNavButton 
          active={currentFeature === Feature.DISTILLER} 
          onClick={() => setCurrentFeature(Feature.DISTILLER)}
          icon={<BookOpen size={24} />}
        />
        <MobileNavButton 
          active={currentFeature === Feature.HOME} 
          onClick={() => setCurrentFeature(Feature.HOME)}
          icon={<GraduationCap size={24} />}
        />
        <MobileNavButton 
          active={currentFeature === Feature.MENTOR} 
          onClick={() => setCurrentFeature(Feature.MENTOR)}
          icon={<Moon size={24} />}
        />
        <MobileNavButton 
          active={currentFeature === Feature.NAVIGATOR} 
          onClick={() => setCurrentFeature(Feature.NAVIGATOR)}
          icon={<Compass size={24} />}
        />
      </div>
    </div>
  );
};

const NavButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all duration-200 ${
      active 
        ? 'bg-slate-800 text-white shadow-inner' 
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
    }`}
  >
    {icon}
    {label}
  </button>
);

const MobileNavButton = ({ active, onClick, icon }: { active: boolean, onClick: () => void, icon: React.ReactNode }) => (
  <button
    onClick={onClick}
    className={`p-3 rounded-xl transition-all ${
      active ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-500 hover:bg-slate-800'
    }`}
  >
    {icon}
  </button>
);

const Home = ({ onViewChange }: { onViewChange: (v: Feature) => void }) => (
  <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center space-y-12">
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
        Học nhàn tênh, <br />
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600">
          Cân mọi Deadline
        </span>
      </h1>
      <p className="text-xl text-slate-400 max-w-2xl mx-auto">
        Trợ lý AI toàn năng dành cho sinh viên. Từ tóm tắt bài giảng 30s, debug code lúc nửa đêm cho đến lên kế hoạch làm đồ án chi tiết.
      </p>
      <div className="flex flex-wrap justify-center gap-4 pt-4">
        <button 
          onClick={() => onViewChange(Feature.DISTILLER)}
          className="px-8 py-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-500 text-white rounded-2xl font-semibold transition-all shadow-xl group"
        >
          <div className="flex items-center gap-3">
            <BookOpen className="text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>Tóm tắt bài giảng</span>
          </div>
        </button>
        <button 
           onClick={() => onViewChange(Feature.MENTOR)}
           className="px-8 py-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-indigo-500 text-white rounded-2xl font-semibold transition-all shadow-xl group"
        >
          <div className="flex items-center gap-3">
            <Moon className="text-indigo-400 group-hover:scale-110 transition-transform" />
            <span>Gia sư 24/7</span>
          </div>
        </button>
        <button 
           onClick={() => onViewChange(Feature.NAVIGATOR)}
           className="px-8 py-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500 text-white rounded-2xl font-semibold transition-all shadow-xl group"
        >
          <div className="flex items-center gap-3">
            <Compass className="text-emerald-400 group-hover:scale-110 transition-transform" />
            <span>Lên plan dự án</span>
          </div>
        </button>
      </div>
    </div>
    
    <div className="text-slate-600 text-sm font-mono">
      Powered by Google Gemini 2.5 Flash
    </div>
  </div>
);

export default App;