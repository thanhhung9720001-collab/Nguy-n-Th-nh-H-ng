import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, BrainCircuit, RefreshCw, File } from 'lucide-react';
import { distillLecture, fileToGenerativePart } from '../services/gemini';
import { DistillerResult } from '../types';

const LectureDistiller: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DistillerResult | null>(null);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [mode, setMode] = useState<'upload' | 'text'>('upload');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!file && !textInput) return;
    setLoading(true);
    setResult(null);
    setUserAnswers([]);
    setShowResults(false);

    try {
      let base64Data = undefined;
      let mimeType = undefined;

      if (mode === 'upload' && file) {
        base64Data = await fileToGenerativePart(file);
        mimeType = file.type;
      }

      const data = await distillLecture(textInput, base64Data, mimeType);
      setResult(data);
      setUserAnswers(new Array(data.quiz.length).fill(-1));
    } catch (error) {
      console.error("Error distilling lecture:", error);
      alert("Có lỗi xảy ra khi phân tích. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (qIndex: number, optionIndex: number) => {
    const newAnswers = [...userAnswers];
    newAnswers[qIndex] = optionIndex;
    setUserAnswers(newAnswers);
  };

  const calculateScore = () => {
    if (!result) return 0;
    return result.quiz.reduce((acc, q, idx) => {
      return acc + (userAnswers[idx] === q.correctAnswerIndex ? 1 : 0);
    }, 0);
  };

  const isWordDoc = (file: File) => file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-8 pb-24">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center justify-center gap-3">
          <BrainCircuit className="w-8 h-8 text-cyan-400" />
          Lecture Distiller
        </h2>
        <p className="text-slate-400">Máy chưng cất kiến thức - Hiểu sâu trong 30 giây</p>
      </div>

      {/* Input Section */}
      <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl border border-slate-700 shadow-xl">
        <div className="flex gap-4 mb-6 justify-center">
          <button
            onClick={() => setMode('upload')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${mode === 'upload' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
          >
            Chụp ảnh / Tải file
          </button>
          <button
            onClick={() => setMode('text')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${mode === 'text' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
          >
            Nhập nội dung
          </button>
        </div>

        <div className="space-y-4">
          {mode === 'upload' ? (
            <div className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center hover:border-cyan-400 transition-colors cursor-pointer relative">
              <input 
                type="file" 
                accept="image/*,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
                onChange={handleFileChange} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center gap-3">
                {file && file.type === 'application/pdf' ? (
                  <FileText className="w-10 h-10 text-red-400" />
                ) : file && isWordDoc(file) ? (
                  <FileText className="w-10 h-10 text-blue-500" />
                ) : file ? (
                   <div className="relative">
                      <File className="w-10 h-10 text-cyan-400" />
                   </div>
                ) : (
                  <Upload className="w-10 h-10 text-slate-400" />
                )}
                
                <span className="text-slate-300 font-medium">
                  {file ? file.name : "Kéo thả hoặc nhấn để tải Slide / PDF / Word"}
                </span>
                <span className="text-xs text-slate-500">Hỗ trợ JPG, PNG, PDF, DOCX</span>
              </div>
            </div>
          ) : (
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Paste nội dung bài giảng vào đây..."
              className="w-full h-40 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || (!file && !textInput)}
            className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-cyan-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <RefreshCw className="animate-spin" /> : <FileText />}
            {loading ? "Đang chưng cất..." : "Phân tích ngay"}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="space-y-8 animate-fade-in-up">
          {/* Summary Card */}
          <div className="bg-slate-800/50 rounded-2xl border border-blue-500/30 p-6 shadow-lg">
            <h3 className="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" /> Tóm tắt cốt lõi
            </h3>
            <div className="prose prose-invert prose-p:text-slate-300 max-w-none leading-relaxed">
              {result.summary.split('\n').map((line, i) => (
                <p key={i} className="mb-2">{line}</p>
              ))}
            </div>
          </div>

          {/* Quiz Section */}
          <div className="bg-slate-800/50 rounded-2xl border border-purple-500/30 p-6 shadow-lg">
            <h3 className="text-xl font-bold text-purple-400 mb-6 flex items-center gap-2">
              <BrainCircuit className="w-5 h-5" /> Active Recall Quiz
            </h3>
            
            <div className="space-y-8">
              {result.quiz.map((q, qIdx) => (
                <div key={qIdx} className="space-y-3">
                  <p className="font-semibold text-lg text-slate-100">{qIdx + 1}. {q.question}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = userAnswers[qIdx] === optIdx;
                      const isCorrect = q.correctAnswerIndex === optIdx;
                      let btnClass = "bg-slate-700/50 hover:bg-slate-600 border-slate-600";
                      
                      if (showResults) {
                        if (isCorrect) btnClass = "bg-green-600/20 border-green-500 text-green-300";
                        else if (isSelected && !isCorrect) btnClass = "bg-red-600/20 border-red-500 text-red-300";
                        else btnClass = "opacity-50 border-slate-700";
                      } else if (isSelected) {
                        btnClass = "bg-blue-600 text-white border-blue-500";
                      }

                      return (
                        <button
                          key={optIdx}
                          disabled={showResults}
                          onClick={() => handleAnswerSelect(qIdx, optIdx)}
                          className={`text-left p-3 rounded-lg border transition-all ${btnClass}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-slate-700 pt-6">
              {!showResults ? (
                <button
                  onClick={() => setShowResults(true)}
                  disabled={userAnswers.includes(-1)}
                  className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-lg font-bold transition-all disabled:opacity-50"
                >
                  Xem kết quả
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-bold text-white">
                    Điểm số: <span className={calculateScore() === 5 ? "text-green-400" : "text-yellow-400"}>{calculateScore()}/5</span>
                  </span>
                  {calculateScore() === 5 && <span className="text-green-400 flex items-center gap-1"><CheckCircle className="w-5 h-5"/> Xuất sắc!</span>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LectureDistiller;