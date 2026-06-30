import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Calendar, FileText, Send, User, Bot, AlertTriangle, Link as LinkIcon, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../utils/api';

const TaskWorkspacePage = () => {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const { data } = await api.get(`/tasks/${id}`);
        setTask(data);
      } catch (error) {
        console.error('Failed to load task', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const toggleChecklist = async (index) => {
    if (!task) return;
    const newChecklist = [...(task.task_kit.checklist || [])];
    newChecklist[index].completed = !newChecklist[index].completed;
    
    // Optimistic UI update
    setTask({
      ...task,
      task_kit: {
        ...task.task_kit,
        checklist: newChecklist
      }
    });

    try {
      await api.put(`/tasks/${id}/progress`, {
        checklist: newChecklist
      });
    } catch (error) {
      console.error('Failed to update progress', error);
      // Revert if failed
      newChecklist[index].completed = !newChecklist[index].completed;
      setTask({ ...task, task_kit: { ...task.task_kit, checklist: newChecklist } });
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userMessage = { role: 'user', parts: [{ text: chatMessage }] };
    const currentHistory = [...chatHistory, userMessage];
    setChatHistory(currentHistory);
    setChatMessage('');
    setChatLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        taskId: id,
        message: userMessage.parts[0].text,
        history: chatHistory.map(m => ({ role: m.role, parts: m.parts }))
      });
      setChatHistory([...currentHistory, { role: 'model', parts: [{ text: data.reply }] }]);
    } catch (error) {
      console.error('Chat error', error);
      setChatHistory([...currentHistory, { role: 'model', parts: [{ text: "Sorry, I'm having trouble connecting right now." }] }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <span className="ml-3 text-lg font-medium text-gray-700">Loading Workspace...</span>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <span className="text-lg font-medium text-gray-700">Task not found.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center space-x-6">
          <Link to="/dashboard" className="p-2 -ml-2 text-gray-400 hover:text-gray-900 rounded-xl hover:bg-gray-100 transition-colors flex items-center">
            <ArrowLeft className="w-5 h-5 mr-1" />
            <span className="text-sm font-semibold hidden sm:inline">Back</span>
          </Link>
          <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>
          <div>
            <h1 className="font-extrabold text-xl text-gray-900 leading-tight">{task.title}</h1>
            <div className="flex items-center mt-1 space-x-4">
              <span className={`flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold ${task.ai_analysis?.riskLevel === 'HIGH' ? 'bg-red-100 text-red-700' : task.ai_analysis?.riskLevel === 'LOW' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                {task.ai_analysis?.riskLevel} RISK
              </span>
              <span className="text-sm font-semibold text-gray-500">
                {task.ai_analysis?.successProbability || 92}%
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-6">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Due Date</span>
            <span className="text-sm font-bold text-gray-900">
              {new Date(task.deadline).toLocaleDateString()} &middot; {task.ai_analysis?.estimatedWork || '3h 20m'}
            </span>
          </div>
          <button 
            onClick={() => setIsWorking(!isWorking)}
            className={`${isWorking ? 'bg-red-600 hover:bg-red-700' : 'bg-primary hover:bg-blue-700'} text-white font-bold py-2.5 px-6 rounded-xl shadow-sm transition-colors hidden sm:block`}
          >
            {isWorking ? 'Stop Working' : 'Start Focus Mode'}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-full lg:w-2/3 flex flex-col overflow-y-auto p-6 md:p-8 space-y-8 bg-gray-50">
          
          {!isWorking ? (
            <>
              {/* AI Brain Card */}
              <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden relative shrink-0">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
                <div className="p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-blue-50 p-2.5 rounded-xl">
                      <Bot className="w-6 h-6 text-primary" />
                    </div>
                    <h2 className="text-xl font-extrabold text-gray-900">AI Brain</h2>
                  </div>
                  
                  <p className="text-lg text-gray-700 font-medium mb-8">
                    I analyzed your task. You have only <span className="text-gray-900 font-bold">{task.ai_analysis?.timeRemaining || '3 hours'}</span> remaining.
                  </p>

                  <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Estimated work</h4>
                      <p className="text-xl font-extrabold text-gray-900">{task.ai_analysis?.estimatedWork || '4 hours'}.</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Risk</h4>
                      <p className={`text-xl font-extrabold ${task.ai_analysis?.riskLevel === 'HIGH' ? 'text-red-600' : 'text-gray-900'}`}>
                        {task.ai_analysis?.riskLevel || 'HIGH'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 mb-8">
                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Recommendation</h4>
                    <div className="space-y-3">
                      {(task.ai_analysis?.recommendations || ['Start immediately.', 'Finish UI today.', 'Backend tomorrow morning.']).map((rec, i) => (
                        <div key={i} className="flex items-start">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 mr-3 shrink-0"></div>
                          <p className="text-gray-800 font-semibold">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 pt-6">
                    <span className="font-bold text-gray-900">Confidence</span>
                    <div className="flex items-center space-x-3">
                      <div className="w-48 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${task.ai_analysis?.confidence || 94}%` }}></div>
                      </div>
                      <span className="font-extrabold text-primary">{task.ai_analysis?.confidence || 94}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expected Outcome Card */}
              <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden shrink-0">
                <div className="p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-green-50 p-2.5 rounded-xl">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                    <h2 className="text-xl font-extrabold text-gray-900">Expected Outcome</h2>
                  </div>
                  
                  <div className="bg-gray-900 rounded-2xl p-6 text-white mb-8">
                    <h4 className="text-sm font-medium text-gray-400 mb-2">If you follow my plan</h4>
                    <div className="flex items-center text-xl font-bold">
                      <CheckCircle2 className="w-6 h-6 text-green-400 mr-2" />
                      Complete before deadline
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-gray-100">
                    <div className="pt-4 md:pt-0">
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Success Probability</h4>
                      <p className="text-3xl font-extrabold text-green-600">{task.ai_analysis?.successProbability || 92}%</p>
                    </div>
                    <div className="pt-4 md:pt-0 md:pl-6">
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Miss Chance</h4>
                      <p className="text-3xl font-extrabold text-gray-900">{task.ai_analysis?.missChance || 8}%</p>
                    </div>
                    <div className="pt-4 md:pt-0 md:pl-6">
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Expected Finish</h4>
                      <p className="text-2xl font-extrabold text-gray-900 mt-1">{task.ai_analysis?.expectedFinish || '9:15 PM'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Task Kit Card */}
              <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden shrink-0">
                <div className="p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-3">
                      <div className="bg-purple-50 p-2.5 rounded-xl">
                        <FileText className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-extrabold text-gray-900">AI Task Kit</h2>
                        <p className="text-sm text-gray-500 font-medium mt-0.5">Everything you need</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {(task.task_kit?.resources || [
                      { title: 'Assignment PDF', type: 'PDF' },
                      { title: 'React Docs', type: 'Docs' },
                      { title: 'GitHub Repo', type: 'GitHub' },
                      { title: 'JWT Tutorial', type: 'Tutorial' },
                      { title: 'API Docs', type: 'Docs' },
                      { title: 'Figma Design', type: 'Figma' }
                    ]).map((resource, index) => (
                      <a key={index} href={resource.url || '#'} className="bg-gray-50 hover:bg-blue-50 hover:border-blue-200 border border-transparent rounded-2xl p-5 text-center transition-all group flex flex-col items-center justify-center cursor-pointer h-32">
                        <FileText className="w-8 h-8 text-gray-400 group-hover:text-primary mb-3 transition-colors" />
                        <span className="font-bold text-gray-900 text-sm">{resource.title}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setIsWorking(true)}
                className="w-full shrink-0 bg-gray-900 hover:bg-black text-white font-extrabold text-lg py-5 rounded-2xl shadow-lg transition-transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center"
              >
                ▶ Start Working
              </button>
            </>
          ) : (
            <>
              {/* Execution View */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="border-b border-gray-100 p-6 bg-gray-50 flex justify-between items-center">
                  <h2 className="text-lg font-extrabold text-gray-900 flex items-center">
                    <CheckCircle2 className="w-5 h-5 text-primary mr-2" />
                    Execution Checklist
                  </h2>
                  <span className="text-sm font-medium text-gray-500 bg-white px-3 py-1 rounded-full border border-gray-200 shadow-sm">
                    {task.task_kit?.checklist?.filter(item => item.completed).length || 0} / {task.task_kit?.checklist?.length || 0} Completed
                  </span>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {(task.task_kit?.checklist || []).map((item, index) => (
                      <div key={index} onClick={() => toggleChecklist(index)} className={`flex items-center p-3 rounded-xl border cursor-pointer transition-all ${item.completed ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200 hover:border-primary/50'}`}>
                        <div className={`mr-4 w-6 h-6 rounded-full border-2 flex items-center justify-center ${item.completed ? 'bg-success border-success text-white' : 'border-gray-300'}`}>
                          {item.completed && <CheckCircle2 className="w-4 h-4" />}
                        </div>
                        <span className={`text-sm ${item.completed ? 'text-gray-500 line-through' : 'text-gray-700 font-medium'}`}>{item.title || item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
                <div className="border-b border-gray-100 p-5 bg-gray-50">
                  <h2 className="text-md font-extrabold text-gray-900 flex items-center">
                    <Clock className="w-4 h-4 text-primary mr-2" />
                    AI Execution Timeline
                  </h2>
                </div>
                <div className="p-5">
                  <div className="space-y-0 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
                    {(task.task_kit?.executionTimeline || []).map((step, index) => (
                      <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active py-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-white bg-blue-100 text-primary font-bold text-xs shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                          {step.stepNumber}
                        </div>
                        <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-3 rounded-lg border border-gray-100 bg-white shadow-sm">
                          <h4 className="text-sm font-bold text-gray-900">{step.title}</h4>
                          <p className="text-xs text-gray-500 mt-1">{step.duration}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="hidden lg:flex w-1/3 flex-col bg-white border-l border-gray-200">
          <div className="h-14 border-b border-gray-100 flex items-center px-6 bg-gray-50/50">
            <Bot className="w-4 h-4 text-primary mr-2" />
            <h2 className="font-bold text-gray-900">Task Assistant</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/30">
            <div className={`flex w-full justify-start`}>
              <div className={`flex max-w-[85%] flex-row`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-blue-100 text-primary mr-3`}>
                  <Bot className="w-4 h-4" />
                </div>
                <div className={`px-4 py-2 rounded-2xl text-sm bg-white border border-gray-100 text-gray-700 shadow-sm rounded-tl-sm`}>
                  Hi! I'm your AI task assistant. I've analyzed this task and prepared your execution kit. How can I help you complete it?
                </div>
              </div>
            </div>
            {chatHistory.map((msg, idx) => (
              <div key={idx} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-primary text-white ml-3' : 'bg-blue-100 text-primary mr-3'}`}>
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`px-4 py-2 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-primary text-white rounded-tr-sm' 
                      : 'bg-white border border-gray-100 text-gray-700 shadow-sm rounded-tl-sm'
                  }`}>
                    {msg.parts[0].text}
                  </div>
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex w-full justify-start">
                <div className="flex max-w-[85%] flex-row">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-blue-100 text-primary mr-3">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="px-4 py-2 rounded-2xl text-sm bg-white border border-gray-100 text-gray-700 shadow-sm rounded-tl-sm flex items-center">
                    <Loader2 className="w-4 h-4 animate-spin text-gray-400 mr-2" />
                    Thinking...
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 bg-white">
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Ask about this task..."
                className="w-full pl-4 pr-12 py-3 border border-gray-200 rounded-xl focus:ring-primary focus:border-primary bg-gray-50 focus:bg-white transition-colors"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
              />
              <button 
                type="submit"
                className="absolute right-2 p-2 text-primary hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};

export default TaskWorkspacePage;
