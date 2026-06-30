import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Sparkles, Upload, File, ShieldCheck, Loader2, FileText } from 'lucide-react';
import api from '../utils/api';

const CreateTaskPage = () => {
  const { register, handleSubmit } = useForm();
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState("Creating task...");
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleZoneClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      let documentText = '';
      if (file) {
        setLoadingStatus("Processing document...");
        const formData = new FormData();
        formData.append('document', file);
        const uploadRes = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        documentText = uploadRes.data.text;
      }

      setLoadingStatus("Saving task...");
      const taskRes = await api.post('/tasks', {
        title: data.title,
        description: data.description,
        deadline: data.deadline,
        estimatedTime: data.estimatedTime || 'N/A',
        difficulty: data.difficulty || 'Medium',
        category: data.category || 'General',
        tags: []
      });

      const newTaskId = taskRes.data.id;

      setLoadingStatus("AI is generating your Task Kit...");
      await api.post('/ai/analyze-task', {
        taskId: newTaskId,
        documentText
      });

      navigate(`/workspace/${newTaskId}`);
    } catch (error) {
      console.error("Error creating task:", error);
      alert("Failed to create task");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 sticky top-0 z-10">
        <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors mr-4">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center space-x-2 border-l border-gray-200 pl-4">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span className="font-bold text-gray-900">Create New Task</span>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto py-8 px-4 sm:px-6">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Task Details</h2>
            <p className="text-gray-600">Provide enough context for the AI to build your execution workspace.</p>
          </div>

          <form className="p-6 md:p-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Task Name</label>
                <input
                  type="text"
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-primary focus:border-primary bg-white shadow-sm transition-colors"
                  placeholder="e.g. Complete React Authentication Assignment"
                  {...register("title", { required: true })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description & Requirements</label>
                <textarea
                  rows="4"
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-primary focus:border-primary bg-white shadow-sm transition-colors"
                  placeholder="Paste the full assignment description, rubrics, or notes here..."
                  {...register("description", { required: true })}
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                  <input
                    type="datetime-local"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-primary focus:border-primary bg-white shadow-sm transition-colors text-gray-700"
                    {...register("deadline", { required: true })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Time</label>
                  <select
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-primary focus:border-primary bg-white shadow-sm transition-colors text-gray-700"
                    {...register("estimatedTime")}
                  >
                    <option value="< 1 hour">Less than 1 hour</option>
                    <option value="1-3 hours">1-3 hours</option>
                    <option value="3-5 hours">3-5 hours</option>
                    <option value="1 day">A full day</option>
                    <option value="Multiple days">Multiple days</option>
                  </select>
                </div>
              </div>
            </div>

            <hr className="border-gray-100" />

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900">Resources</h3>
              <p className="text-sm text-gray-500">Attach files, URLs, or repos so the AI can include them in your Task Kit.</p>
              
              <label className="block text-sm font-semibold text-gray-700 mb-2">Upload Related Documents</label>
              <div 
                className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-xl transition-colors relative overflow-hidden group cursor-pointer ${isDragging ? 'border-primary bg-blue-50' : 'border-gray-300 bg-gray-50 hover:border-primary'}`}
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleZoneClick}
              >
                <div className="space-y-2 text-center">
                  {file ? (
                    <div className="flex flex-col items-center">
                      <FileText className="mx-auto h-12 w-12 text-primary" />
                      <p className="mt-2 text-sm text-gray-900 font-medium">{file.name}</p>
                    </div>
                  ) : (
                    <>
                      <Upload className="mx-auto h-12 w-12 text-gray-400 group-hover:text-primary transition-colors" />
                      <div className="flex text-sm text-gray-600 justify-center">
                        <span className="relative font-medium text-primary hover:text-blue-700">
                          Upload a file
                        </span>
                        <input ref={fileInputRef} id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf,.txt" />
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PDF, TXT up to 10MB</p>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Related Links (GitHub, Docs, Figma)</label>
                <div className="flex space-x-2">
                  <input
                    type="url"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-primary focus:border-primary bg-white shadow-sm transition-colors"
                    placeholder="https://github.com/..."
                  />
                  <button type="button" className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors">
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end space-x-4 border-t border-gray-100 pt-6">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm flex items-center disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {loadingStatus}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Create & Analyze
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CreateTaskPage;
