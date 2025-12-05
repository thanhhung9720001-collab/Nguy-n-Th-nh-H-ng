import React, { useState } from 'react';
import { Compass, ListTodo, Clock, CheckSquare, PlusCircle, ArrowRight } from 'lucide-react';
import { navigateAssignment } from '../services/gemini';
import { NavigatorResult, Task } from '../types';

const AssignmentNavigator: React.FC = () => {
  const [requirement, setRequirement] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NavigatorResult | null>(null);

  const handlePlan = async () => {
    if (!requirement.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const data = await navigateAssignment(requirement);
      setResult(data);
    } catch (error) {
      console.error("Navigator error:", error);
      alert("Không thể phân tích yêu cầu. Thử lại sau nhé!");
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'High': return 'bg-red-500/20 text-red-300 border-red-500/50';
      case 'Medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50';
      case 'Low': return 'bg-green-500/20 text-green-300 border-green-500/50';
      default: return 'bg-slate-700 text-slate-300';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-8 pb-24">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-500 flex items-center justify-center gap-3">
          <Compass className="w-8 h-8 text-emerald-400" />
          Assignment Navigator
        </h2>
        <p className="text-slate-400">La bàn dự án - Chia nhỏ để trị, Agile style</p>
      </div>

      {!result ? (
        <div className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl border border-slate-700 shadow-xl max-w-2xl mx-auto">
          <label className="block text-slate-300 font-medium mb-3">Copy yêu cầu Assignment của bạn vào đây:</label>
          <textarea
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            className="w-full h-48 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-6"
            placeholder="Ví dụ: Xây dựng website bán hàng bằng ReactJS có chức năng giỏ hàng, đăng nhập và thanh toán..."
          />
          <button
            onClick={handlePlan}
            disabled={loading || !requirement.trim()}
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Compass className="animate-spin" /> : <ListTodo />}
            {loading ? "Đang lên kế hoạch..." : "Lập kế hoạch tác chiến"}
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              <span className="text-emerald-400">Dự án:</span> {result.projectName}
            </h3>
            <button 
              onClick={() => setResult(null)} 
              className="text-slate-400 hover:text-white text-sm underline"
            >
              Tạo mới
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {result.tasks.map((task) => (
              <div key={task.id} className="bg-slate-800 rounded-xl border border-slate-700 p-5 hover:border-emerald-500/50 transition-all group flex flex-col h-full">
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-xs px-2 py-1 rounded border ${getPriorityColor(task.priority)} font-bold`}>
                    {task.priority}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock size={12} /> {task.estimatedTime}
                  </span>
                </div>
                
                <h4 className="text-lg font-bold text-slate-100 mb-2 leading-tight">{task.title}</h4>
                <p className="text-slate-400 text-sm mb-4 flex-1">{task.description}</p>
                
                <div className="mt-auto pt-4 border-t border-slate-700/50 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-mono">#{task.id}</span>
                  <button className="text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-emerald-500/10 p-2 rounded-lg">
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            ))}
            
            {/* Add Task Placeholder */}
            <div className="border-2 border-dashed border-slate-700 rounded-xl p-5 flex flex-col items-center justify-center text-slate-500 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors cursor-pointer min-h-[200px]">
              <PlusCircle className="w-10 h-10 mb-2 opacity-50" />
              <span className="font-medium">Thêm task thủ công</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentNavigator;