/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Layers, 
  Image as ImageIcon, 
  History, 
  Settings, 
  Download, 
  Trash2, 
  Plus, 
  CheckCircle2, 
  X, 
  Search,
  Bell,
  HelpCircle,
  MoreHorizontal,
  ExternalLink,
  LayoutGrid,
  List,
  Filter,
  ArrowUpRight,
  ChevronRight,
  Files,
  Folder,
  FolderOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type View = 'dashboard' | 'single' | 'bulk' | 'history' | 'settings';

interface UploadedFile {
  id: string;
  file: File;
  preview: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  result?: string;
}

// --- Components ---

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [activeTab, setActiveTab] = useState<'single' | 'bulk'>('single');
  const [singleFile, setSingleFile] = useState<UploadedFile | null>(null);
  const [bulkFiles, setBulkFiles] = useState<UploadedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [outputPath, setOutputPath] = useState<string>('/Downloads/BG-Studio-Pro');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'processing' | 'completed'>('all');
  const [outputFormat, setOutputFormat] = useState<'png' | 'jpg' | 'webp'>('png');
  const [imageQuality, setImageQuality] = useState<'standard' | 'hd'>('hd');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bulkInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // --- Handlers ---

  const handleSingleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newFile: UploadedFile = {
        id: Math.random().toString(36).substr(2, 9),
        file,
        preview: URL.createObjectURL(file),
        status: 'pending'
      };
      setSingleFile(newFile);
    }
  };

  const handleBulkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length > 0) {
      const newFiles: UploadedFile[] = files.map(file => ({
        id: Math.random().toString(36).substr(2, 9),
        file,
        preview: URL.createObjectURL(file),
        status: 'pending'
      }));
      setBulkFiles(prev => [...prev, ...newFiles]);
    }
  };

  const processSingle = async () => {
    if (!singleFile) return;
    setIsProcessing(true);
    setSingleFile(prev => prev ? { ...prev, status: 'processing' } : null);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSingleFile(prev => prev ? { ...prev, status: 'completed', result: prev.preview } : null);
    setIsProcessing(false);
    showToast('Background removal completed successfully!');
  };

  const processBulk = async () => {
    if (bulkFiles.length === 0) return;
    setIsProcessing(true);
    
    // Only process those that are still 'pending'
    const pendingFiles = bulkFiles.filter(f => f.status === 'pending');
    
    for (const file of pendingFiles) {
      // Update status to processing for the specific file
      setBulkFiles(prev => prev.map(f => f.id === file.id ? { ...f, status: 'processing' } : f));
      
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update status to completed
      setBulkFiles(prev => prev.map(f => f.id === file.id ? { ...f, status: 'completed', result: f.preview } : f));
    }
    
    setIsProcessing(false);
    if (pendingFiles.length > 0) {
      showToast('Bulk background removal completed successfully!');
    }
  };

  const filteredBulkFiles = filterStatus === 'all' ? bulkFiles : bulkFiles.filter(f => f.status === filterStatus);

  // --- Views ---

  const DashboardContent = () => (
    <div className="space-y-6">
      {/* Main Tool Area */}
      <div className="dashboard-card">
        <div className="border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex bg-slate-100 p-1 rounded-xl w-fit">
            <button 
              onClick={() => setActiveTab('single')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'single' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Single Image
            </button>
            <button 
              onClick={() => setActiveTab('bulk')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'bulk' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Bulk Processing
            </button>
          </div>
          <div className="flex items-center gap-3 relative">
            {/* Filter Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowFilterMenu(!showFilterMenu);
                  setShowSettingsMenu(false);
                }}
                className={`p-2 rounded-lg transition-colors ${showFilterMenu ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <Filter size={18} />
              </button>
              <AnimatePresence>
                {showFilterMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 p-2 z-30"
                  >
                    <p className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Filter by Status</p>
                    {(['all', 'pending', 'processing', 'completed'] as const).map((status) => (
                      <button
                        key={status}
                        onClick={() => {
                          setFilterStatus(status);
                          setShowFilterMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${filterStatus === status ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}
                      >
                        {status}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Tool Settings Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowSettingsMenu(!showSettingsMenu);
                  setShowFilterMenu(false);
                }}
                className={`p-2 rounded-lg transition-colors ${showSettingsMenu ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <Settings size={18} />
              </button>
              <AnimatePresence>
                {showSettingsMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 p-4 z-30"
                  >
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Output Format</p>
                        <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1 rounded-lg">
                          {(['png', 'jpg', 'webp'] as const).map((fmt) => (
                            <button
                              key={fmt}
                              onClick={() => setOutputFormat(fmt)}
                              className={`py-1 text-[10px] font-bold uppercase rounded-md transition-all ${outputFormat === fmt ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                            >
                              {fmt}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Image Quality</p>
                        <div className="grid grid-cols-2 gap-1 bg-slate-50 p-1 rounded-lg">
                          {(['standard', 'hd'] as const).map((q) => (
                            <button
                              key={q}
                              onClick={() => setImageQuality(q)}
                              className={`py-1 text-[10px] font-bold uppercase rounded-md transition-all ${imageQuality === q ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="p-8">
          {activeTab === 'single' ? (
            <div className="max-w-4xl mx-auto">
              {!singleFile ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 rounded-2xl p-16 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all group"
                >
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload size={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Drop your image here</h3>
                  <p className="text-slate-500 mb-6">Supports PNG, JPG, WebP up to 10MB</p>
                  <button className="btn-primary">Browse Files</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Original</p>
                    <div className="aspect-square rounded-2xl bg-slate-100 overflow-hidden border border-slate-200 flex items-center justify-center">
                      <img src={singleFile.preview} alt="Original" className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Result</p>
                    <div className="aspect-square rounded-2xl bg-slate-200 bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] overflow-hidden border border-slate-200 flex items-center justify-center relative">
                      {singleFile.status === 'processing' ? (
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                          <p className="text-blue-600 font-bold">Removing background...</p>
                        </div>
                      ) : singleFile.status === 'completed' ? (
                        <motion.img 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          src={singleFile.result} 
                          alt="Result" 
                          className="max-w-full max-h-full object-contain" 
                          referrerPolicy="no-referrer" 
                        />
                      ) : (
                        <div className="text-slate-400 flex flex-col items-center gap-2">
                          <ImageIcon size={48} className="opacity-20" />
                          <p className="font-medium">Ready to process</p>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-3 pt-2">
                      {singleFile.status === 'completed' ? (
                        <>
                          <button className="flex-1 btn-primary"><Download size={18} /> Download {imageQuality.toUpperCase()}</button>
                          <button onClick={() => setSingleFile(null)} className="btn-secondary"><Trash2 size={18} /></button>
                        </>
                      ) : (
                        <button 
                          onClick={processSingle} 
                          disabled={isProcessing}
                          className="flex-1 btn-primary"
                        >
                          {isProcessing ? 'Processing...' : 'Remove Background'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {bulkFiles.length === 0 ? (
                <div 
                  onClick={() => bulkInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 rounded-2xl p-16 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all group"
                >
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Layers size={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Upload multiple images</h3>
                  <p className="text-slate-500 mb-6">Select unlimited images for bulk processing</p>
                  <button className="btn-primary">Select Images</button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Bulk Stats Display */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="dashboard-card p-4 flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                          <Files size={20} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Queue</p>
                          <p className="text-xl font-bold text-slate-900">{bulkFiles.length}</p>
                        </div>
                      </div>
                      <div className="dashboard-card p-4 flex items-center gap-4">
                        <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
                          <CheckCircle2 size={20} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Processed</p>
                          <p className="text-xl font-bold text-emerald-600">{bulkFiles.filter(f => f.status === 'completed').length}</p>
                        </div>
                      </div>
                      <div className="dashboard-card p-4 flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                          <div className={`w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full ${isProcessing ? 'animate-spin' : ''}`}></div>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Remaining</p>
                          <p className="text-xl font-bold text-blue-600">{bulkFiles.filter(f => f.status !== 'completed').length}</p>
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    {bulkFiles.length > 0 && (
                      <div className="dashboard-card p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-slate-700">Overall Progress</span>
                            <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                              {Math.round((bulkFiles.filter(f => f.status === 'completed').length / bulkFiles.length) * 100)}%
                            </span>
                          </div>
                          <button 
                            onClick={processBulk} 
                            disabled={isProcessing || bulkFiles.every(f => f.status === 'completed')}
                            className="btn-primary py-1.5 px-4 text-sm shadow-md"
                          >
                            {isProcessing ? 'Processing...' : 'Start Bulk Removal'}
                          </button>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${(bulkFiles.filter(f => f.status === 'completed').length / bulkFiles.length) * 100}%` }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            className="h-full bg-blue-600 rounded-full"
                          />
                        </div>
                        <div className="mt-2 flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          <span>0%</span>
                          <span>{bulkFiles.filter(f => f.status === 'completed').length} of {bulkFiles.length} images completed</span>
                          <span>100%</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                    {filteredBulkFiles.map((file) => (
                      <div key={file.id} className="aspect-square rounded-xl bg-slate-100 overflow-hidden border border-slate-200 relative group">
                        <img src={file.preview} alt="Bulk" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div className={`absolute inset-0 flex items-center justify-center ${file.status === 'processing' ? 'bg-black/40' : file.status === 'completed' ? 'bg-emerald-500/20' : 'bg-black/0 group-hover:bg-black/20'} transition-all`}>
                          {file.status === 'processing' && <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                          {file.status === 'completed' && <CheckCircle2 className="text-white" size={24} />}
                          {file.status === 'pending' && <button onClick={() => setBulkFiles(prev => prev.filter(f => f.id !== file.id))} className="opacity-0 group-hover:opacity-100 p-2 bg-white text-red-500 rounded-full shadow-lg transition-opacity"><Trash2 size={14} /></button>}
                        </div>
                      </div>
                    ))}
                    <button 
                      onClick={() => bulkInputRef.current?.click()}
                      className="aspect-square rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/30 transition-all"
                    >
                      <Plus size={24} />
                      <span className="text-xs font-bold mt-1">Add</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="text-sm font-bold text-slate-600">{bulkFiles.length} images selected</div>
                    <div className="flex gap-3">
                      <button onClick={() => setBulkFiles([])} className="text-slate-500 hover:text-slate-700 text-sm font-bold">Clear All</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f8fafc]">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-slate-200 bg-white fixed h-full z-20">
        <div className="p-6 flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200 overflow-hidden">
            <img src="https://i.ibb.co.com/BHy58rY5/khopeed.png" alt="KhoRemove BG" className="w-7 h-7 object-contain" referrerPolicy="no-referrer" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">KhoRemove BG</span>
        </div>

        <div className="px-4 space-y-1 flex-1">
          <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Main Menu</p>
          <button onClick={() => setCurrentView('dashboard')} className={`sidebar-link w-full ${currentView === 'dashboard' ? 'active' : ''}`}>
            <LayoutGrid size={20} /> Dashboard
          </button>
          <button onClick={() => setCurrentView('single')} className={`sidebar-link w-full ${currentView === 'single' ? 'active' : ''}`}>
            <ImageIcon size={20} /> Single Editor
          </button>
          <button onClick={() => setCurrentView('bulk')} className={`sidebar-link w-full ${currentView === 'bulk' ? 'active' : ''}`}>
            <Files size={20} /> Bulk Process
          </button>
          <button onClick={() => setCurrentView('history')} className={`sidebar-link w-full ${currentView === 'history' ? 'active' : ''}`}>
            <History size={20} /> History
          </button>
          
          <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-8 mb-2">System</p>
          <button onClick={() => setCurrentView('settings')} className={`sidebar-link w-full ${currentView === 'settings' ? 'active' : ''}`}>
            <Settings size={20} /> Settings
          </button>
          <button className="sidebar-link w-full">
            <HelpCircle size={20} /> Support
          </button>
        </div>

        <div className="p-4 mt-auto">
          <div className="bg-slate-900 rounded-2xl p-5 text-white relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-xs font-bold text-blue-400 uppercase mb-1">Pro Plan</p>
              <p className="text-sm font-bold mb-3">Unlimited Access</p>
              <button className="w-full py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                Upgrade <ArrowUpRight size={14} />
              </button>
            </div>
            <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-blue-500/10 rounded-full blur-2xl"></div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top Navigation */}
        <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-10 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search projects, files..." 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-blue-600 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-px bg-slate-200 mx-1"></div>
            <div className="flex items-center gap-3 pl-2">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-bold text-slate-900">Budi Frayasa</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Free Account</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-600 font-bold">
                BF
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Area */}
        <div className="p-6 sm:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Studio Dashboard</h1>
                <p className="text-slate-500 text-sm">Manage your background removal projects and assets.</p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={async () => {
                    try {
                      if ('showDirectoryPicker' in window) {
                        // @ts-ignore
                        const dirHandle = await window.showDirectoryPicker();
                        setOutputPath(dirHandle.name);
                      } else {
                        throw new Error('API not supported');
                      }
                    } catch (err) {
                      console.log('Native picker failed, using fallback', err);
                      // Fallback for browsers/iframes that don't support showDirectoryPicker
                      const newPath = prompt("Enter output folder path:", outputPath);
                      if (newPath) setOutputPath(newPath);
                    }
                  }}
                  className="btn-primary text-sm"
                >
                  <Folder size={18} /> Set Output Folder
                </button>
                <div className="hidden md:flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm">
                  <div className="flex items-center gap-2 text-slate-500">
                    <FolderOpen size={18} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Output:</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-700 truncate max-w-[150px]">
                    {outputPath}
                  </span>
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {currentView === 'dashboard' ? <DashboardContent /> : (
                  <div className="dashboard-card p-12 flex flex-col items-center justify-center text-center min-h-[60vh]">
                    <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 mb-6 border border-slate-100">
                      {currentView === 'history' ? <History size={40} /> : <Settings size={40} />}
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2 capitalize">{currentView} Module</h2>
                    <p className="text-slate-500 max-w-sm mb-8">This module is currently being optimized for your professional workflow. Check back soon!</p>
                    <button onClick={() => setCurrentView('dashboard')} className="btn-secondary">
                      Back to Dashboard
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Hidden Inputs */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleSingleUpload} 
        accept="image/*" 
        className="hidden" 
      />
      <input 
        type="file" 
        ref={bulkInputRef} 
        onChange={handleBulkUpload} 
        accept="image/*" 
        multiple 
        className="hidden" 
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 pointer-events-auto"
            >
              <div className="w-8 h-8 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center">
                <CheckCircle2 size={20} />
              </div>
              <span className="font-medium">{toastMessage}</span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
