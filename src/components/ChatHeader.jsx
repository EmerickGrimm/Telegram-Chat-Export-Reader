import React from 'react';
import { Upload, Moon, Sun, Coffee, Bug } from 'lucide-react';

const ChatHeader = ({ chatTitle, isDarkMode, onToggleDarkMode, onLoadClick, isAccountChat, isAccountExport, accountContext, onBackToAccount }) => {
  return (
    <div className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {chatTitle.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{chatTitle || 'Chat'}</h1>
            <p className="max-w-[52vw] truncate text-xs text-gray-500" title={accountContext || undefined}>{accountContext || (isAccountExport ? 'Telegram account export' : 'Exported conversation')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isAccountChat && <button onClick={onBackToAccount} className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-200">← Account</button>}
          <a href="https://buymeacoffee.com/emerickgrimm" target="_blank" rel="noreferrer" aria-label="Support this project on Buy Me a Coffee" title="Support this project" className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100 sm:px-3">
            <Coffee className="h-4 w-4" /><span className="hidden sm:inline">Support</span>
          </a>
          <a href="https://github.com/EmerickGrimm/Telegram-Chat-Export-Reader/issues" target="_blank" rel="noreferrer" aria-label="Report a bug on GitHub" title="Report a bug" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 sm:px-3">
            <Bug className="h-4 w-4" /><span className="hidden sm:inline">Bug</span>
          </a>
          <button
            onClick={onToggleDarkMode}
            className="bg-slate-100 hover:bg-slate-200 text-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-100 px-3 py-2 rounded-full font-medium transition flex items-center gap-2 text-sm"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button
            onClick={onLoadClick}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full font-medium transition flex items-center gap-2 text-sm"
          >
            <Upload className="w-4 h-4" />
            Upload Export
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
