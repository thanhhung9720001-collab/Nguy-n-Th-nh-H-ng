import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, Code, Moon, Bot, User, Trash2 } from 'lucide-react';
import { consultMentor, fileToGenerativePart } from '../services/gemini';
import { Message } from '../types';

const MidnightMentor: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'model', text: "Chào cú đêm! Gặp lỗi code gì hóc búa à? Quăng vào đây anh giải thích tiếng Việt bình dân cho, không chơi thuật ngữ hại não đâu!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedImage(e.target.files[0]);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || loading) return;

    const userMsgId = Date.now().toString();
    let imageBase64: string | undefined = undefined;

    if (selectedImage) {
      imageBase64 = await fileToGenerativePart(selectedImage);
    }

    const newMessage: Message = {
      id: userMsgId,
      role: 'user',
      text: input,
      image: imageBase64
    };

    setMessages(prev => [...prev, newMessage]);
    setInput('');
    setSelectedImage(null);
    setLoading(true);

    try {
      // Prepare history for context, excluding the latest one we just added locally
      const history = messages.map(m => ({ role: m.role, text: m.text, image: m.image }));
      
      const responseText = await consultMentor(history, newMessage.text, imageBase64);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText
      };
      setMessages(prev => [...prev, botMessage]);

    } catch (error) {
      console.error("Mentor error:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "Oáp... Mạng lag quá hoặc server ngủ gật rồi. Bạn thử lại chút nữa nhé!"
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-80px)] max-w-4xl mx-auto flex flex-col p-2 md:p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 bg-indigo-900/30 p-4 rounded-xl border border-indigo-500/30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500 rounded-full">
            <Moon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-indigo-300">Midnight Mentor</h2>
            <p className="text-xs text-indigo-400">Gia sư bóng đêm 24/7</p>
          </div>
        </div>
        <button 
          onClick={() => setMessages([{ id: '0', role: 'model', text: "Chào cú đêm! Gặp lỗi code gì hóc búa à? Quăng vào đây anh giải thích tiếng Việt bình dân cho!" }])}
          className="text-slate-400 hover:text-white transition-colors"
          title="Clear Chat"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[85%] md:max-w-[75%] gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-600' : 'bg-indigo-600'}`}>
                {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
              </div>
              
              <div className={`p-4 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none shadow-md'
              }`}>
                {msg.image && (
                  <img src={`data:image/png;base64,${msg.image}`} alt="User upload" className="max-w-full h-auto rounded-lg mb-3 border border-white/20" />
                )}
                <div className="whitespace-pre-wrap font-sans text-sm md:text-base leading-relaxed">
                  {msg.text}
                </div>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start w-full">
            <div className="flex gap-2">
               <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-slate-800 p-4 rounded-2xl rounded-tl-none border border-slate-700">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl p-2 border border-slate-700 flex flex-col gap-2 relative">
        {selectedImage && (
          <div className="absolute bottom-full left-0 mb-2 p-2 bg-slate-800 rounded-lg border border-slate-600 flex items-center gap-2">
            <span className="text-xs text-slate-300 truncate max-w-[200px]">{selectedImage.name}</span>
            <button onClick={() => setSelectedImage(null)} className="text-red-400 hover:text-red-300"><XCircle size={16}/></button>
          </div>
        )}
        <div className="flex items-end gap-2">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 text-slate-400 hover:text-cyan-400 hover:bg-slate-700/50 rounded-xl transition-all"
          >
            <ImageIcon className="w-6 h-6" />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageSelect} 
            accept="image/*" 
            className="hidden" 
          />
          
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Paste code lỗi hoặc hỏi gì đó..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-200 placeholder-slate-500 resize-none py-3 max-h-32 min-h-[48px]"
            rows={1}
          />

          <button
            onClick={handleSend}
            disabled={loading || (!input.trim() && !selectedImage)}
            className="p-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-indigo-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper component for icon used above
function XCircle({ size }: { size: number }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
    )
}

export default MidnightMentor;