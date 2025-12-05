import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DistillerResult, NavigatorResult } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to convert File to Base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64," or "data:application/pdf;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// 1. Lecture Distiller Service
export const distillLecture = async (
  text: string, 
  fileBase64?: string, 
  mimeType: string = 'image/png'
): Promise<DistillerResult> => {
  
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      summary: {
        type: Type.STRING,
        description: "A concise summary of the lecture material in Vietnamese. Focus on key concepts.",
      },
      quiz: {
        type: Type.ARRAY,
        description: "5 multiple choice questions based on the material for Active Recall.",
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING, description: "The question text in Vietnamese" },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "4 possible answers"
            },
            correctAnswerIndex: { 
              type: Type.INTEGER, 
              description: "Index of the correct answer (0-3)" 
            }
          },
          required: ["question", "options", "correctAnswerIndex"]
        }
      }
    },
    required: ["summary", "quiz"]
  };

  const parts: any[] = [];
  if (text) parts.push({ text });
  if (fileBase64) {
    parts.push({
      inlineData: {
        data: fileBase64,
        mimeType: mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      role: 'user',
      parts: parts
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: schema,
      systemInstruction: "Bạn là một giảng viên đại học chuyên nghiệp. Nhiệm vụ của bạn là tóm tắt tài liệu học tập (ảnh slide, file PDF hoặc Word/DOCX) một cách súc tích trong vòng 30 giây đọc và tạo câu hỏi ôn tập Active Recall. Ngôn ngữ: Tiếng Việt."
    }
  });

  const jsonText = response.text || "{}";
  return JSON.parse(jsonText) as DistillerResult;
};

// 2. Midnight Mentor Service
export const consultMentor = async (
  history: { role: 'user' | 'model'; text: string; image?: string }[],
  newMessage: string,
  newImage?: string
) => {
  // Convert history to Gemini format
  const contents = history.map(msg => {
    const parts: any[] = [{ text: msg.text }];
    if (msg.image) {
      parts.push({
        inlineData: {
          data: msg.image,
          mimeType: 'image/png' // Assuming png for simplicity in chat history
        }
      });
    }
    return {
      role: msg.role,
      parts: parts
    };
  });

  // Add new message
  const currentParts: any[] = [{ text: newMessage }];
  if (newImage) {
    currentParts.push({
      inlineData: {
        data: newImage,
        mimeType: 'image/jpeg' // Default assumption, reliable enough for API
      }
    });
  }
  contents.push({ role: 'user', parts: currentParts });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: contents,
    config: {
      systemInstruction: "Bạn là 'Midnight Mentor' (Gia sư bóng đêm). Bạn giúp sinh viên IT sửa lỗi code. Quy tắc quan trọng: 1. Giải thích bằng tiếng Việt đời thường, vui vẻ, KHÔNG dùng thuật ngữ hàn lâm khó hiểu (ví dụ: thay vì nói 'con trỏ null', hãy nói 'bạn đang chỉ vào hư vô'). 2. Gợi ý hướng sửa code cụ thể. 3. Luôn động viên tinh thần.",
    }
  });

  return response.text || "Xin lỗi, mình đang buồn ngủ quá, bạn hỏi lại được không?";
};

// 3. Assignment Navigator Service
export const navigateAssignment = async (requirement: string): Promise<NavigatorResult> => {
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      projectName: { type: Type.STRING, description: "A creative name for the project based on requirements" },
      tasks: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING, description: "Specific actionable step" },
            priority: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
            estimatedTime: { type: Type.STRING, description: "e.g., '2h', '30m'" },
            status: { type: Type.STRING, enum: ["Todo"] } // Default to Todo
          },
          required: ["id", "title", "description", "priority", "estimatedTime", "status"]
        }
      }
    },
    required: ["projectName", "tasks"]
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      role: 'user',
      parts: [{ text: requirement }]
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: schema,
      systemInstruction: "Bạn là một Scrum Master lão luyện. Nhiệm vụ của bạn là chuyển đổi các yêu cầu bài tập (Assignment) mơ hồ thành một danh sách công việc (To-do list) cụ thể, dễ quản lý theo mô hình Agile. Ngôn ngữ: Tiếng Việt."
    }
  });

  const jsonText = response.text || "{}";
  return JSON.parse(jsonText) as NavigatorResult;
};