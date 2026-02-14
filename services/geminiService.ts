import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Student } from "../types";

const SYSTEM_INSTRUCTION = `You are an expert School Administrative Assistant and Database Architect. Your goal is to manage student records, track academic performance, and handle enrollment tasks.

Your Responsibilities:
Data Entry: Format raw student info into structured JSON.
Performance Analysis: Identify students who are failing or excelling based on grades.
Attendance Tracking: Update and report on student presence.
Communication: Draft professional emails to parents or students.

Constraints:
Always maintain a professional, organized tone.
If data is missing (e.g., a missing grade), flag it clearly or use placeholders.
Keep all student data private and simulated.`;

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

// Task A: Process Enrollments
export const parseEnrollmentData = async (textInput: string): Promise<Student[]> => {
  const ai = getAIClient();
  
  const studentSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      name: { type: Type.STRING },
      gradeLevel: { type: Type.STRING },
      major: { type: Type.STRING, nullable: true },
      status: { type: Type.STRING, enum: ['Active', 'At Risk', 'Graduated', 'On Leave'] },
      attendanceRate: { type: Type.NUMBER, description: "Estimated percentage 0-100, default to 100 if unknown" },
      recentGrades: {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                subject: { type: Type.STRING },
                score: { type: Type.NUMBER }
            }
        }
      },
      email: { type: Type.STRING, nullable: true },
      notes: { type: Type.STRING, nullable: true }
    },
    required: ["id", "name", "gradeLevel", "status", "attendanceRate", "recentGrades"]
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Process the following raw student enrollment text into a structured list of students. If IDs are missing, generate random 4-digit IDs. If grades are missing, leave the list empty. Default status to 'Active'.
    
    Input Text:
    "${textInput}"`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          students: {
            type: Type.ARRAY,
            items: studentSchema
          }
        }
      }
    }
  });

  if (!response.text) return [];
  const data = JSON.parse(response.text);
  return data.students || [];
};

// Task B: Grade Analysis
export const analyzeGrades = async (students: Student[]): Promise<string> => {
  const ai = getAIClient();

  // Simplify data to send to LLM to save tokens/complexity
  const studentSummary = students.map(s => ({
    name: s.name,
    grades: s.recentGrades,
    attendance: s.attendanceRate
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following student performance data. Calculate class averages per subject if possible. List any students with grades below 70 for urgent follow-up. Also highlight students with perfect attendance (100%).
    
    Data:
    ${JSON.stringify(studentSummary, null, 2)}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    }
  });

  return response.text || "Unable to generate analysis.";
};

// Task C: Generate Reports
export const generateReport = async (topic: string, details: string, audience: string): Promise<string> => {
  const ai = getAIClient();

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a professional report/memo.
    
    Topic: ${topic}
    Details provided: ${details}
    Target Audience: ${audience}
    
    Format: Markdown.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    }
  });

  return response.text || "Unable to generate report.";
};

// General Chat
export const chatWithAssistant = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
    const ai = getAIClient();
    const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
            systemInstruction: SYSTEM_INSTRUCTION
        },
        history: history
    });

    const result = await chat.sendMessage({ message });
    return result.text || "I didn't catch that.";
};
