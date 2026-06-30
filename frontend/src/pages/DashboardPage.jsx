import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Plus, CheckCircle2, AlertCircle, Clock, LayoutDashboard, CheckSquare, Target, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await api.get('/tasks');
        setTasks(data);
      } catch (error) {
        console.error('Failed to fetch tasks', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const highPriorityCount = tasks.filter(t => t.ai_analysis?.priority === 'High' && t.status !== 'completed').length;
  const upcomingCount = tasks.filter(t => t.status !== 'completed').length;

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <ShieldCheck className="w-6 h-6 text-primary mr-2" />
          <span className="font-bold text-lg text-gray-900">Deadline AI</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          <a href="#" className="flex items-center px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-medium">
            <LayoutDashboard className="w-5 h-5 mr-3" />
            Dashboard
          </a>
          <a href="#" className="flex items-center px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl font-medium transition-colors">
            <CheckSquare className="w-5 h-5 mr-3" />
            My Tasks
          </a>
          <a href="#" className="flex items-center px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl font-medium transition-colors">
            <Target className="w-5 h-5 mr-3" />
            Life Score
          </a>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <div className="flex items-center space-x-4">
            <Link to="/create-task" className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-all shadow-sm flex items-center">
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Link>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
              JD
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          
          {/* Top Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm col-span-1 md:col-span-1">
              <h1 className="text-3xl font-extrabold text-gray-900">Welcome back, {user?.name?.split(' ')[0] || 'User'}!</h1>
              <p className="text-gray-600 mt-1">Here is your execution overview.</p>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-blue-50 p-2 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                </div>
              </div>
              <p className="text-sm font-medium text-gray-500 mb-1">Completed Tasks</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{completedCount}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-red-50 p-2 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-danger" />
                </div>
              </div>
              <p className="text-sm font-medium text-gray-500 mb-1">Urgent Tasks</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{highPriorityCount}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-amber-50 p-2 rounded-lg">
                  <Clock className="w-5 h-5 text-warning" />
                </div>
              </div>
              <p className="text-sm font-medium text-gray-500 mb-1">Upcoming</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{upcomingCount}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Priority Queue */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Priority Queue</h2>
                <a href="#" className="text-sm font-medium text-primary hover:text-blue-700">View all</a>
              </div>
              
              {loading ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
                  Loading your tasks...
                </div>
              ) : tasks.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">You're all caught up!</h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">No impending deadlines. Take a break or start a new task early.</p>
                  <Link 
                    to="/create-task"
                    className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-md"
                  >
                    Create New Task
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {tasks.map(task => (
                    <div key={task.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow relative overflow-hidden group">
                      <div className={`absolute top-0 left-0 w-1 h-full ${task.ai_analysis?.priority === 'High' ? 'bg-red-500' : task.ai_analysis?.priority === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                      
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-lg font-bold text-gray-900 leading-tight">{task.title}</h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${task.ai_analysis?.priority === 'High' ? 'bg-red-50 text-red-700' : task.ai_analysis?.priority === 'Medium' ? 'bg-yellow-50 text-yellow-700' : 'bg-green-50 text-green-700'}`}>
                          {task.ai_analysis?.priority || 'Normal'}
                        </span>
                      </div>
                      
                      <div className="flex items-center text-gray-600 text-sm mb-6">
                        <Clock className="h-4 w-4 mr-2" />
                        <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
                      </div>
                      
                      <button 
                        onClick={() => navigate(`/workspace/${task.id}`)}
                        className="w-full flex items-center justify-center py-2 px-4 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Open Workspace <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Recommendation */}
            <div className="lg:col-span-1">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Today's Focus</h2>
              <div className="bg-gradient-to-br from-blue-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center space-x-2 mb-4">
                    <ShieldCheck className="w-5 h-5 text-blue-200" />
                    <span className="text-sm font-medium text-blue-200">AI Recommendation</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">Start with React Assignment</h3>
                  <p className="text-blue-100 text-sm mb-6 line-clamp-3">
                    You have 3 hours available today and this task takes an estimated 2 hours. It's high risk due to the upcoming deadline. Let's get it out of the way.
                  </p>
                  <button className="w-full bg-white text-blue-700 font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                    Start Execution
                  </button>
                </div>
                
                {/* Decorative background shapes */}
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-white opacity-5 blur-2xl"></div>
                <div className="absolute bottom-0 right-0 -mr-8 -mb-8 w-32 h-32 rounded-full bg-white opacity-10 blur-xl"></div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
