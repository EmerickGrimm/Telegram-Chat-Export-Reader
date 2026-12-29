import React, { useState, useEffect, useRef } from 'react';
import ChatHeader from './components/ChatHeader';
import MessageList from './components/MessageList';
import EmptyState from './components/EmptyState';
import AccountView from './components/AccountView';
import { parseHTML } from './utils/fileHandler';
import { parseMessage, parseJsonExport, parseAccountExport } from './utils/parser';

const App = () => {
  const [messages, setMessages] = useState([]);
  const [chatTitle, setChatTitle] = useState('');
  const [accountExport, setAccountExport] = useState(null);
  const [selectedAccountChat, setSelectedAccountChat] = useState(null);
  const [isAccountChatOpen, setIsAccountChatOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });
  const fileInputRef = useRef(null);
  const accountUsername = accountExport?.account?.personal_information?.username || '';
  const accountLabel = accountUsername ? (accountUsername.startsWith('@') ? accountUsername : `@${accountUsername}`) : accountExport?.name;
  const accountContext = selectedAccountChat
    ? `${accountLabel} / ${selectedAccountChat.source === 'left_chats' ? 'Left chats' : 'Chats'} / ${(selectedAccountChat.type || 'chat').replace(/_/g, ' ')}`
    : accountExport ? `Telegram account export · ${accountLabel}` : '';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleFolderSelect = async (e) => {
    const files = Array.from(e.target.files);
    e.target.value = '';
    if (files.length === 0) return;

    setLoading(true);
    setProgress(0);
    setMessages([]);
    setAccountExport(null);
    setSelectedAccountChat(null);
    setIsAccountChatOpen(false);
    
    try {
      const firstPath = files[0]?.webkitRelativePath || '';
      const basePath = firstPath.split('/')[0] || '';
      const jsonFiles = files.filter(file => file.name.toLowerCase().endsWith('.json'))
        .sort((a, b) => Number(b.name.toLowerCase() === 'result.json') - Number(a.name.toLowerCase() === 'result.json'));
      const htmlFile = files.find(file => /(?:^|\/)messages(?:1)?\.html$/i.test(file.webkitRelativePath || file.name));

      for (const jsonFile of jsonFiles) {
        try {
          const data = JSON.parse(await jsonFile.text());
          const isAccountExport = Array.isArray(data?.chats?.list) || Array.isArray(data?.left_chats?.list) || Boolean(
            data?.personal_information || data?.profile_pictures || data?.profile_music || data?.contacts || data?.sessions || data?.web_sessions || data?.other_data
          );
          if (isAccountExport) {
            const parsed = await parseAccountExport(data, files);
            setAccountExport(parsed);
            setChatTitle(parsed.name);
            setMessages([]);
            return;
          }
          if (Array.isArray(data?.messages)) {
            const parsed = await parseJsonExport(data, files, setProgress);
            setChatTitle(parsed.title);
            setMessages(parsed.messages);
            return;
          }
        } catch (error) {
          console.warn(`Skipping unreadable or unsupported JSON file: ${jsonFile.name}`, error);
        }
      }

      if (!htmlFile) {
        alert(jsonFiles.length ? 'No supported Telegram export was found in the selected folder.' : 'No messages.html or Telegram JSON export found in the selected folder');
        return;
      }

      const text = await htmlFile.text();
      const doc = parseHTML(text);
      const title = doc.querySelector('.page_header .text')?.textContent.trim() || 'Chat';
      setChatTitle(title);
      const messageElements = doc.querySelectorAll('.message');
      const parsedMessages = [];
      const BATCH_SIZE = 100;
      for (let i = 0; i < messageElements.length; i += BATCH_SIZE) {
        const batch = Array.from(messageElements).slice(i, i + BATCH_SIZE);
        const batchResults = await Promise.all(batch.map(msgEl => parseMessage(msgEl, files, basePath)));
        parsedMessages.push(...batchResults);
        setMessages([...parsedMessages]);
        setProgress(messageElements.length ? (parsedMessages.length / messageElements.length) * 100 : 100);
        await new Promise(resolve => setTimeout(resolve, 0));
      }

      const byId = new Map(parsedMessages.map(message => [message.id.replace('message', ''), message]));
      setMessages(parsedMessages.map(message => message.replyTo && message.replyTo.messageId && !message.replyTo.isAnotherChat && byId.has(String(message.replyTo.messageId))
        ? { ...message, replyTo: { ...message.replyTo, quotedMessage: byId.get(String(message.replyTo.messageId)) } }
        : message));
    } catch (error) {
      console.error('Failed to load Telegram export:', error);
      alert('Could not read this Telegram export. Make sure the export files are complete and valid.');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleAccountChatOpen = async chat => {
    setLoading(true);
    setProgress(0);
    setSelectedAccountChat(chat);
    setChatTitle(chat.name || 'Chat');
    setMessages([]);
    setIsAccountChatOpen(true);
    try {
      const parsed = await parseJsonExport({ name: chat.name || 'Chat', messages: chat.messages || [] }, accountExport?.files || [], setProgress);
      setSelectedAccountChat({ ...chat, name: parsed.title });
      setChatTitle(parsed.title);
      setMessages(parsed.messages);
    } catch (error) {
      console.error('Failed to parse chat from account export:', error);
      alert('Could not read this chat from the account export.');
      setIsAccountChatOpen(false);
      setSelectedAccountChat(null);
      setMessages([]);
      setChatTitle(accountExport?.name || 'Telegram Account');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col app-shell">
      <ChatHeader 
        chatTitle={chatTitle} 
        isAccountChat={Boolean(accountExport && isAccountChatOpen)}
        isAccountExport={Boolean(accountExport)}
        accountContext={accountContext}
        onBackToAccount={() => { setIsAccountChatOpen(false); setSelectedAccountChat(null); setChatTitle(accountExport?.name || 'Telegram Account'); setMessages([]); }}
        isDarkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(prevMode => !prevMode)}
        onLoadClick={() => fileInputRef.current?.click()} 
      />

      {accountExport && !isAccountChatOpen ? (
        <AccountView account={accountExport.account} profilePictures={accountExport.profilePictures} profileMusic={accountExport.profileMusic} chats={accountExport.chats} leftChats={accountExport.leftChats} onOpenChat={handleAccountChatOpen} />
      ) : accountExport && isAccountChatOpen && loading ? (
        <div className="flex-1 overflow-y-auto">
          <EmptyState loading progress={progress} loadingMessage="Loading full conversation..." />
        </div>
      ) : accountExport && isAccountChatOpen && messages.length === 0 ? (
        <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-950">
          <div className="mx-auto mt-12 max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm dark:bg-slate-900">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">No messages in this chat</h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">This chat is listed under {selectedAccountChat?.source === 'left_chats' ? 'Left chats' : 'Chats'}, but its export contains no messages.</p>
            <button onClick={() => { setIsAccountChatOpen(false); setSelectedAccountChat(null); setChatTitle(accountExport.name || 'Telegram Account'); }} className="mt-5 rounded-full bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600">Back to account</button>
          </div>
        </div>
      ) : messages.length === 0 ? (
        <div className="flex-1 overflow-y-auto">
          <EmptyState 
            loading={loading}
            progress={loading ? progress : null}
            onLoadClick={() => fileInputRef.current?.click()} 
          />
        </div>
      ) : (
        <MessageList key={selectedAccountChat?.key || chatTitle} messages={messages} />
      )}

      <input
        ref={fileInputRef}
        type="file"
        webkitdirectory="true"
        directory="true"
        multiple
        onChange={handleFolderSelect}
        className="hidden"
      />
    </div>
  );
};

export default App;
