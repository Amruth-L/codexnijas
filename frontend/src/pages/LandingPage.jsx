import { Link } from 'react-router-dom';
import { ShieldCheck, Clock, ArrowRight, BrainCircuit, CheckCircle2 } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <nav className="w-full bg-white/80 backdrop-blur-md border-b border-gray-100 fixed top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <div className="bg-primary/10 p-2 rounded-xl">
                <ShieldCheck className="w-6 h-6 text-primary" />
              </div>
              <span className="font-bold text-xl text-gray-900 tracking-tight">Deadline AI</span>
            </div>
            <div className="flex space-x-4 items-center">
              <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
                Sign In
              </Link>
              <Link to="/register" className="bg-primary text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-all shadow-sm hover:shadow">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-grow pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full font-medium text-sm mb-8 border border-blue-100">
          <BrainCircuit className="w-4 h-4" />
          <span>The Next Generation Productivity OS</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
          Complete Tasks, <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Not Just Remember Them.</span>
        </h1>
        
        <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto mb-10 leading-relaxed">
          Deadline AI automatically creates a complete execution workspace for every task. Stop searching for documents and start executing.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <Link to="/register" className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-primary text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 hover:-translate-y-1">
            <span>Start For Free</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="#how-it-works" className="w-full sm:w-auto flex items-center justify-center bg-white text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg border border-gray-200 hover:bg-gray-50 transition-all">
            How it works
          </Link>
        </div>

        {/* Feature Highlights */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm text-left hover:shadow-md transition-shadow">
            <div className="bg-blue-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <CheckCircle2 className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Context-Aware Workspaces</h3>
            <p className="text-gray-600">Every task comes pre-loaded with the exact PDFs, links, and code repos you need to finish it.</p>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm text-left hover:shadow-md transition-shadow">
            <div className="bg-amber-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <Clock className="w-6 h-6 text-warning" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Smart Priority Engine</h3>
            <p className="text-gray-600">AI predicts deadline risk and breaks your work into a step-by-step execution timeline.</p>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm text-left hover:shadow-md transition-shadow">
            <div className="bg-green-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <BrainCircuit className="w-6 h-6 text-success" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Task-Aware Chatbot</h3>
            <p className="text-gray-600">An AI assistant that actually knows what you're working on and answers questions based on your task kit.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <span className="font-bold text-gray-900">Deadline AI</span>
          </div>
          <p className="text-gray-500 text-sm">© 2026 Deadline AI. Hackathon MVP.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
