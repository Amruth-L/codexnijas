import { GoogleGenerativeAI } from '@google/generative-ai';
import pool from '../utils/db.js';

export const analyzeTask = async (req, res) => {
  const { taskId, documentText } = req.body;
  
  try {
    const taskRes = await pool.query('SELECT * FROM public.tasks WHERE id = $1 AND user_id = $2', [taskId, req.user.id]);
    if (taskRes.rows.length === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }
    const task = taskRes.rows[0];

    // ... (Mocked response section remains above if no API key, but we skip it here since we are replacing the prompt below)


    if (!process.env.GEMINI_API_KEY) {
      // Mocked response
      const aiAnalysis = {
        priority: 'High',
        riskPercentage: 85,
        riskLevel: 'High Risk',
        riskReason: 'Short deadline with complex requirements.',
        suggestedFirstStep: 'Review the requirements carefully.'
      };
      const taskKit = {
        checklist: [
          { title: 'Read requirements', completed: false },
          { title: 'Setup project', completed: false },
          { title: 'Implement feature', completed: false }
        ],
        executionTimeline: [
          { stepNumber: 1, title: 'Read requirements', duration: '15 Minutes' },
          { stepNumber: 2, title: 'Setup project', duration: '30 Minutes' }
        ],
        resources: [
          { title: 'Documentation', type: 'Documentation', url: 'https://developer.mozilla.org' }
        ]
      };

      const updated = await pool.query(
        'UPDATE public.tasks SET ai_analysis = $1, task_kit = $2 WHERE id = $3 RETURNING *',
        [aiAnalysis, taskKit, taskId]
      );
      return res.json(updated.rows[0]);
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      Analyze this task and return a JSON object with the execution plan.
      Task Name: ${task.title}
      Description: ${task.description}
      Deadline: ${task.deadline}
      Estimated Time: ${task.estimated_time}
      Difficulty: ${task.difficulty}
      Category: ${task.category}
      
      Additional Document Context (if provided, use this to generate very specific execution steps and resources):
      ${documentText ? documentText.substring(0, 5000) : 'None provided.'}
      
      CRITICAL INSTRUCTIONS:
      1. Tailor all recommendations, checklist items, and resources EXACTLY to the technology requested (e.g. Python, React).
      2. If it is a coding task, provide at least one relevant YouTube tutorial link in the "resources" array.
      3. Do NOT provide generic UI/UX or React resources unless specifically requested.
      
      Respond STRICTLY with a valid JSON object matching this schema:
      {
        "priority": "High" | "Medium" | "Low",
        "riskPercentage": Number (0-100),
        "riskLevel": "HIGH" | "MEDIUM" | "LOW",
        "riskReason": "String explaining the risk",
        "suggestedFirstStep": "String",
        "checklist": [{ "title": "String", "completed": false }],
        "executionTimeline": [{ "stepNumber": Number, "title": "String", "duration": "String (e.g. 15 Minutes)" }],
        "aiSuggestions": "String (a brief encouraging suggestion)",
        "timeRemaining": "String (e.g., 3 hours remaining)",
        "estimatedWork": "String (e.g., 4 hours)",
        "confidence": Number (0-100),
        "successProbability": Number (0-100),
        "missChance": Number (0-100),
        "expectedFinish": "String (e.g., 9:15 PM)",
        "recommendations": ["String", "String", "String"],
        "resources": [
          { "title": "String", "type": "PDF" | "Docs" | "GitHub" | "Tutorial" | "Figma", "url": "String" }
        ]
      }
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const jsonStr = responseText.replace(/```json\n?|```/g, '').trim();
    const aiData = JSON.parse(jsonStr);

    const aiAnalysis = {
      priority: aiData.priority || 'Medium',
      riskPercentage: aiData.riskPercentage || 50,
      riskLevel: aiData.riskLevel || 'MEDIUM',
      riskReason: aiData.riskReason || 'Average risk based on estimation.',
      suggestedFirstStep: aiData.suggestedFirstStep || 'Start with research.',
      timeRemaining: aiData.timeRemaining || 'Unknown',
      estimatedWork: aiData.estimatedWork || 'Unknown',
      confidence: aiData.confidence || 85,
      successProbability: aiData.successProbability || 85,
      missChance: aiData.missChance || 15,
      expectedFinish: aiData.expectedFinish || 'Before deadline',
      recommendations: aiData.recommendations || ['Start immediately', 'Focus on requirements']
    };

    const taskKit = {
      checklist: aiData.checklist || [],
      executionTimeline: aiData.executionTimeline || [],
      aiSuggestions: aiData.aiSuggestions || 'Good luck!',
      resources: aiData.resources || [
        { title: 'React Docs', type: 'Docs', url: 'https://react.dev' },
        { title: 'Project Repo', type: 'GitHub', url: 'https://github.com' }
      ]
    };

    const updated = await pool.query(
      'UPDATE public.tasks SET ai_analysis = $1, task_kit = $2 WHERE id = $3 RETURNING *',
      [aiAnalysis, taskKit, taskId]
    );
    res.json(updated.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

export const chatWithAi = async (req, res) => {
  const { taskId, message, history } = req.body;
  
  try {
    const taskRes = await pool.query('SELECT * FROM public.tasks WHERE id = $1', [taskId]);
    if (taskRes.rows.length === 0) return res.status(404).json({ message: 'Task not found' });
    const task = taskRes.rows[0];

    if (!process.env.GEMINI_API_KEY) {
      return res.json({ reply: 'This is a mocked AI response because GEMINI_API_KEY is not set.' });
    }

    const context = `
      You are Deadline AI, an expert productivity assistant. 
      The user is currently working on this task: "${task.title}".
      Task details: ${task.description}.
      Always provide context-aware answers related to this task.
      CRITICAL INSTRUCTIONS:
      1. Keep your responses VERY SHORT and concise.
      2. DO NOT use any Markdown formatting whatsoever. No asterisks (*), no hashes (#), no bolding, no italics. Use only plain text and simple line breaks.
    `;

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      systemInstruction: context
    });
    
    const chat = model.startChat({
      history: history || []
    });
    
    const result = await chat.sendMessage(message);
    const responseText = result.response.text();
    
    res.json({ reply: responseText });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
