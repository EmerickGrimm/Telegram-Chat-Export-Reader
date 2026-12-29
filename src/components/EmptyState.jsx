import React from 'react';
import { Send, FolderOpen, Shield } from 'lucide-react';

const EmptyState = ({ onLoadClick, loading, progress, loadingMessage = 'Loading messages...' }) => {
  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="flex justify-center mb-6">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500"></div>
        </div>
        <p className="text-gray-600 font-medium">{loadingMessage}</p>
        {progress != null && (
          <div className="mt-6 max-w-xs mx-auto">
            <div className="bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-400 to-blue-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-500 mt-2">{Math.round(progress)}%</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="text-center py-24">
      <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-50 rounded-full mb-6">
        <Send className="w-10 h-10 text-blue-500" />
      </div>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">No Chat Loaded</h2>
      <p className="text-gray-500 mb-8">Load a Telegram export folder to view the conversation</p>
      <button
        onClick={onLoadClick}
        className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 rounded-full font-medium transition inline-flex items-center gap-2"
      >
        <FolderOpen className="w-5 h-5" />
        Load Telegram Export
      </button>
      <section aria-labelledby="account-export-help" className="mx-auto mt-8 max-w-xl rounded-2xl border border-blue-100 bg-white p-5 text-left shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <h3 id="account-export-help" className="font-semibold text-gray-900 dark:text-slate-100">How to export your whole account history</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-gray-600 dark:text-slate-300">
          <li>Open Telegram Desktop and go to <span className="font-medium text-gray-800 dark:text-slate-100">Settings → Advanced → Export Telegram data</span>.</li>
          <li>Choose the chats and other data to include, then set the export format to <span className="font-medium text-gray-800 dark:text-slate-100">JSON</span>.</li>
          <li>Start the export. When it finishes, click <span className="font-medium text-gray-800 dark:text-slate-100">Load Telegram Export</span> and select the export folder.</li>
        </ol>
        <p className="mt-3 text-xs text-gray-500 dark:text-slate-400">Whole account history exports currently support JSON (.json) only.</p>
      </section>
      
      <div className="mt-12 pt-8 border-t border-gray-200">
        <div className="inline-flex items-start gap-3 text-left bg-green-50 p-4 rounded-lg max-w-md">
          <Shield className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-green-900">100% Private & Local</p>
            <p className="text-sm text-green-700 mt-1">All processing happens in your browser. Your data is never uploaded or stored anywhere.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmptyState;
