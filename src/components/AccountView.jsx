import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';

const sections = [
  ['personal_information', 'Personal information'], ['profile_pictures', 'Profile pictures'], ['stories', 'Stories'],
  ['profile_music', 'Profile music'], ['contacts', 'Contacts'], ['frequent_contacts', 'Frequent contacts'],
  ['sessions', 'Active sessions'], ['web_sessions', 'Web sessions'], ['other_data', 'Other data'],
  ['chats', 'Chats'], ['left_chats', 'Left chats']
];
const label = value => String(value).replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
const chatTypeOrder = ['saved_messages', 'bot_chat', 'personal_chat', 'private_channel', 'public_channel', 'private_supergroup', 'public_supergroup'];
const chatTypeTitles = { saved_messages: 'Saved Messages', bot_chat: 'Bots', personal_chat: 'Private Chats', private_channel: 'Private Channels', public_channel: 'Public Channels', private_supergroup: 'Private Groups', public_supergroup: 'Public Groups' };
const scalar = value => value == null || value === '' ? '—' : typeof value === 'object' ? JSON.stringify(value) : String(value);
const copyableFields = new Set(['phone_number', 'username', 'user_id', 'id', 'last_ip', 'ip', 'url', 'domain_name', 'email']);
const callingCodes = ['1', '7', '20', '27', '30', '31', '32', '33', '34', '36', '39', '40', '41', '43', '44', '45', '46', '47', '48', '49', '51', '52', '53', '54', '55', '56', '57', '58', '60', '61', '62', '63', '64', '65', '66', '81', '82', '84', '86', '90', '91', '92', '93', '94', '95', '98', '211', '212', '213', '216', '218', '220', '221', '222', '223', '224', '225', '226', '227', '228', '229', '230', '231', '232', '233', '234', '235', '236', '237', '238', '239', '240', '241', '242', '243', '244', '245', '246', '248', '249', '250', '251', '252', '253', '254', '255', '256', '257', '258', '260', '261', '262', '263', '264', '265', '266', '267', '268', '269', '290', '291', '297', '298', '299', '350', '351', '352', '353', '354', '355', '356', '357', '358', '359', '370', '371', '372', '373', '374', '375', '376', '377', '378', '380', '381', '382', '383', '385', '386', '387', '389', '420', '421', '423', '500', '501', '502', '503', '504', '505', '506', '507', '508', '509', '590', '591', '592', '593', '594', '595', '596', '597', '598', '599', '670', '672', '673', '674', '675', '676', '677', '678', '679', '680', '681', '682', '683', '685', '686', '687', '688', '689', '690', '691', '692', '850', '852', '853', '855', '856', '880', '886', '960', '961', '962', '963', '964', '965', '966', '967', '968', '970', '971', '972', '973', '974', '975', '976', '977', '992', '993', '994', '995', '996', '998'].sort((a, b) => b.length - a.length);
const groupPhoneDigits = digits => {
  if (digits.length <= 4) return digits;
  const chunks = [digits.slice(-4)];
  for (let end = digits.length - 4; end > 0; end -= 3) chunks.unshift(digits.slice(Math.max(0, end - 3), end));
  return chunks.filter(Boolean).join(' ');
};
const formatPhoneNumber = value => {
  if (value == null || value === '') return '—';
  const raw = String(value).trim();
  const startsWithInternationalPrefix = raw.startsWith('00');
  const isInternational = raw.startsWith('+') || startsWithInternationalPrefix;
  const rawDigits = raw.replace(/\D/g, '');
  const digits = startsWithInternationalPrefix ? rawDigits.slice(2) : rawDigits;
  if (!digits) return String(value);
  if (!isInternational) return groupPhoneDigits(digits);
  const countryCode = callingCodes.find(code => digits.startsWith(code));
  return countryCode ? `+${countryCode} ${groupPhoneDigits(digits.slice(countryCode.length))}` : `+${digits}`;
};
const exportContactsToCsv = contacts => {
  const headers = [...new Set(contacts.flatMap(contact => Object.keys(contact || {})))];
  const cell = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const lines = [headers, ...contacts.map(contact => headers.map(key => key.toLowerCase() === 'phone_number'
    ? formatPhoneNumber(contact?.[key])
    : scalar(contact?.[key])))];
  const csv = `\uFEFF${lines.map(line => line.map(cell).join(',')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'telegram-contacts.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const telegramVoice = value => String(value || '')
  .replace(/\bWe\b/g, 'Telegram').replace(/\bwe\b/g, 'Telegram')
  .replace(/\bOur\b/g, "Telegram's").replace(/\bour\b/g, "Telegram's")
  .replace(/\bUs\b/g, 'Telegram').replace(/\bus\b/g, 'Telegram');
const localDate = value => {
  if (value == null || value === '') return '—';
  const numeric = Number(value);
  const date = Number.isFinite(numeric) && /^\d{9,13}$/.test(String(value))
    ? new Date(numeric * (numeric < 1e12 ? 1000 : 1))
    : new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};
const isIp = value => typeof value === 'string' && /^(?:\d{1,3}\.){3}\d{1,3}$|^[\da-f:]+$/i.test(value) && (value.includes('.') || value.includes(':'));

function Records({ rows, sortableKey, sortDirection, onSort }) {
  const [copied, setCopied] = useState('');
  if (!rows.length) return <p className="text-sm text-gray-500">No data in this section.</p>;
  const keys = [...new Set(rows.flatMap(row => Object.keys(row || {})))];
  const copy = async (value, id) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(id);
      window.setTimeout(() => setCopied(current => current === id ? '' : current), 1400);
    } catch (error) {
      console.error('Could not copy value:', error);
    }
  };
  const shown = (key, value) => key.toLowerCase() === 'phone_number' ? formatPhoneNumber(value) : key.endsWith('_unixtime') ? localDate(value) : /(^|_)(date|created|last_active|edited)(_|$)/i.test(key) ? localDate(value) : scalar(value);
  return <div className="overflow-x-auto rounded-xl border border-gray-200"><table className="w-full text-left text-sm"><thead className="bg-gray-50"><tr>{keys.map(key => {
    const isSortable = sortableKey && key.toLowerCase() === sortableKey.toLowerCase();
    return <th key={key} aria-sort={isSortable ? (sortDirection === 'desc' ? 'descending' : 'ascending') : undefined} className="px-3 py-2 font-semibold text-gray-600">{isSortable ? <button type="button" onClick={onSort} className="inline-flex items-center gap-1 rounded hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:hover:text-blue-300">{label(key)}<span aria-hidden="true">{sortDirection === 'desc' ? '↓' : '↑'}</span><span className="sr-only">Sort by rating</span></button> : label(key)}</th>;
  })}</tr></thead><tbody>{rows.map((row, i) => <tr key={i} className="border-t border-gray-100">{keys.map(key => {
    const value = row?.[key];
    const display = shown(key, value);
    const id = `${i}-${key}`;
    const ip = key.toLowerCase().includes('ip') && isIp(value);
    const canCopy = copyableFields.has(key.toLowerCase());
    return <td key={key} className="max-w-sm px-3 py-2 align-top text-gray-800 break-words">{ip ? <a href={`https://who.is/whois-ip/ip-address/${encodeURIComponent(value)}`} target="_blank" rel="noreferrer" className="rounded px-1 py-0.5 text-blue-600 underline hover:bg-gray-100 dark:text-blue-300 dark:hover:bg-slate-700">{display}</a> : canCopy ? <button type="button" title="Copy" onClick={() => copy(display, id)} className="rounded px-1 py-0.5 text-left hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:text-slate-100 dark:hover:bg-slate-700">{copied === id ? 'Copied!' : display}</button> : display}</td>;
  })}</tr>)}</tbody></table></div>;
}

function StickerPackList({ title, packs }) {
  if (!packs.length) return null;
  return <div className="mb-5"><h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-slate-200">{title}</h4><div className="grid gap-2 sm:grid-cols-2">{packs.map((pack, index) => {
    const url = typeof pack === 'string' ? pack : pack?.url;
    const safeUrl = typeof url === 'string' && /^https:\/\/t\.me\//i.test(url) ? url : null;
    if (!safeUrl) return null;
    let packName = safeUrl.replace(/\/$/, '').split('/').pop();
    try { packName = decodeURIComponent(packName); } catch {}
    return <a key={`${safeUrl}-${index}`} href={safeUrl} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm text-blue-700 hover:bg-gray-50 dark:border-slate-700 dark:text-blue-300 dark:hover:bg-slate-800"><span className="flex min-w-0 items-center gap-2 truncate"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0"><path d="M20 13.5V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.5L20 13.5Z"/><path d="M14 21v-6a2 2 0 0 1 2-2h4M8 8h8M8 12h3"/></svg><span className="truncate">{packName}</span></span><span aria-hidden="true">↗</span></a>;
  })}</div></div>;
}

function DraftList({ drafts }) {
  if (!drafts.length) return null;
  return <div className="mb-5"><h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-slate-200">Drafts</h4><div className="space-y-3">{drafts.map((draft, index) => {
    let body = String(draft.html || draft.text || '');
    if (typeof document !== 'undefined') {
      const parsed = document.createElement('div');
      parsed.innerHTML = body;
      body = parsed.textContent || '';
    }
    const details = Object.entries(draft).filter(([key]) => !['html', 'text', 'chat', 'chat_name'].includes(key));
    return <article key={`${draft.chat || index}-${index}`} className="rounded-xl border border-gray-200 p-4 dark:border-slate-700"><div className="mb-2"><h5 className="font-medium text-gray-900 dark:text-slate-100">{draft.chat_name || draft.chat || `Draft ${index + 1}`}</h5>{draft.chat_name && draft.chat && <p className="text-xs text-gray-500 dark:text-slate-400">{draft.chat}</p>}</div>{body && <p className="whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-3 text-sm text-gray-700 dark:bg-slate-800 dark:text-slate-200">{body}</p>}{details.length > 0 && <dl className="mt-3 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">{details.map(([key, value]) => <div key={key} className="flex gap-1"><dt className="font-medium text-gray-500 dark:text-slate-400">{label(key)}:</dt><dd className="break-all text-gray-700 dark:text-slate-300">{scalar(value)}</dd></div>)}</dl>}</article>;
  })}</div></div>;
}

function ChangeLog({ entries }) {
  if (!Array.isArray(entries)) return null;
  if (entries.length === 0) return <p className="mb-5 text-sm text-gray-500">No recorded account changes.</p>;
  const rows = entries.map(entry => typeof entry === 'object' && entry !== null ? entry : { change: entry });
  return <div className="mb-5"><h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-slate-200">Changes log</h4><Records rows={rows} /></div>;
}

function ChatGroups({ chats, onOpenChat, source }) {
  const grouped = new Map();
  chats.forEach(chat => {
    const type = chat.type || 'other';
    if (!grouped.has(type)) grouped.set(type, []);
    grouped.get(type).push(chat);
  });
  const savedMessages = grouped.get('saved_messages') || [];
  grouped.delete('saved_messages');
  const types = [...grouped.keys()].sort((a, b) => {
    const ai = chatTypeOrder.indexOf(a);
    const bi = chatTypeOrder.indexOf(b);
    return (ai < 0 ? chatTypeOrder.length : ai) - (bi < 0 ? chatTypeOrder.length : bi) || a.localeCompare(b);
  });
  if (!types.length && !savedMessages.length) return <p className="text-sm text-gray-500">No chats in this section.</p>;
  return <div className="space-y-3">{savedMessages.map(chat => <button key={chat.key} onClick={() => onOpenChat({ ...chat, source })} className="flex w-full items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-4 py-3 text-left hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"><span className="min-w-0"><span className="block truncate font-medium text-gray-900 dark:text-slate-100">{chat.name || 'Saved Messages'}</span><span className="text-xs text-gray-500">ID {chat.id ?? '—'} · {chat.messages.length} messages</span></span><span className="shrink-0 text-sm text-blue-600 dark:text-blue-300">Open →</span></button>)}{types.map(type => {
    const entries = grouped.get(type);
    return <details key={type} className="group overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-800 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2 font-semibold text-gray-800 dark:text-slate-100"><svg className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.25 4.24a.75.75 0 0 1 0 1.06l-4.25 4.24a.75.75 0 0 1-1.08 0Z" clipRule="evenodd" /></svg>{chatTypeTitles[type] || label(type)}</span>
        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600 dark:bg-slate-800 dark:text-slate-300">{entries.length}</span>
      </summary>
      <div className="divide-y divide-gray-100 border-t border-gray-100 dark:divide-slate-800 dark:border-slate-800">{entries.map(chat => <button key={chat.key} onClick={() => onOpenChat({ ...chat, source })} className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-slate-800"><span className="min-w-0"><span className="block truncate font-medium text-gray-900 dark:text-slate-100">{chat.name || 'Unnamed chat'}</span><span className="text-xs text-gray-500">ID {chat.id ?? '—'} · {chat.messages.length} messages</span></span><span className="shrink-0 text-sm text-blue-600 dark:text-blue-300">Open →</span></button>)}</div>
    </details>;
  })}</div>;
}

export default function AccountView({ account, profilePictures = [], profileMusic = [], chats, leftChats, onOpenChat }) {
  const [active, setActive] = useState('personal_information');
  const [ratingDescending, setRatingDescending] = useState(true);
  const data = account[active];
  const rows = useMemo(() => {
    if (active === 'chats') return chats;
    if (active === 'left_chats') return leftChats;
    if (active === 'personal_information') return data && [data];
    if (active === 'profile_pictures' || active === 'profile_music') return [];
    if (active === 'other_data') return Object.entries(data || {}).filter(([key, value]) => !/about|^help$|^(installed|created)_stickers$|^drafts$|^changes_log$/i.test(key) && value !== '').map(([key, value]) => ({ section: label(key), data: value }));
    if (active === 'contacts' || active === 'frequent_contacts' || active === 'sessions' || active === 'web_sessions') return data?.list || [];
    return Array.isArray(data) ? data.map(item => typeof item === 'object' ? item : { value: item }) : [];
  }, [active, account, chats, leftChats, data]);
  const aboutEntries = active === 'other_data'
    ? Object.entries(data || {}).filter(([key, value]) => /about|^help$/i.test(key) && typeof value === 'string' && value.trim())
    : data?.about ? [['about', data.about]] : [];
  const installedStickerPacks = active === 'other_data' && Array.isArray(data?.installed_stickers) ? data.installed_stickers : [];
  const createdStickerPacks = active === 'other_data' && Array.isArray(data?.created_stickers) ? data.created_stickers : [];
  const drafts = active === 'other_data' && Array.isArray(data?.drafts) ? data.drafts : [];
  const hasOtherSpecialData = active === 'other_data' && (Array.isArray(data?.changes_log) || Array.isArray(data?.installed_stickers) || Array.isArray(data?.created_stickers) || Array.isArray(data?.drafts));
  const ratingOf = row => {
    const key = Object.keys(row || {}).find(name => name.toLowerCase() === 'rating');
    if (!key || row[key] == null || row[key] === '') return null;
    const value = Number(row[key]);
    return Number.isFinite(value) ? value : null;
  };
  const hasRatings = active === 'frequent_contacts' && rows.some(row => ratingOf(row) !== null);
  const sortedRows = hasRatings ? [...rows].sort((a, b) => {
    const aRating = ratingOf(a);
    const bRating = ratingOf(b);
    if (aRating == null) return 1;
    if (bRating == null) return -1;
    return ratingDescending ? bRating - aRating : aRating - bRating;
  }) : rows;
  const isChatSection = active === 'chats' || active === 'left_chats';

  return <div className="flex-1 min-h-0 overflow-y-auto bg-gray-50 text-gray-900 dark:text-slate-100"><div className="max-w-6xl mx-auto p-4 md:p-6">
    <div className="mb-5"><h2 className="text-2xl font-bold text-gray-900">Account export</h2><p className="mt-1 text-sm text-gray-500">{chats.length} chats · {leftChats.length} left chats · {account.personal_information?.username || ''}</p></div>
    {account.about && <div className="mb-5 rounded-2xl bg-white p-4 text-sm text-gray-600 shadow-sm dark:bg-slate-900 dark:text-slate-300"><h3 className="mb-1 font-semibold text-gray-800 dark:text-slate-100">About this export</h3><p className="whitespace-pre-wrap">{telegramVoice(account.about)}</p></div>}
    <div className="grid gap-5 md:grid-cols-[210px_1fr]">
      <nav className="flex gap-2 overflow-x-auto md:block md:space-y-1">{sections.map(([key, title]) => <button key={key} onClick={() => setActive(key)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm md:block md:w-full ${active === key ? 'bg-blue-100 text-blue-800 font-semibold' : 'text-gray-600 hover:bg-white'}`}>{title}{key === 'chats' ? ` (${chats.length})` : key === 'left_chats' ? ` (${leftChats.length})` : ''}</button>)}</nav>
      <section className="min-w-0 rounded-2xl bg-white p-4 shadow-sm md:p-6"><h3 className="mb-3 text-lg font-semibold text-gray-900">{sections.find(([key]) => key === active)?.[1]}</h3>{aboutEntries.map(([key, value]) => <div key={key} className="mb-4 rounded-xl bg-gray-50 p-4 dark:bg-slate-800"><h4 className="mb-1 text-sm font-semibold text-gray-700 dark:text-slate-200">{label(key)}</h4><p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-slate-300">{telegramVoice(value)}</p></div>)}
        {isChatSection ? <ChatGroups chats={rows} onOpenChat={onOpenChat} source={active} />
          : active === 'profile_pictures' ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{profilePictures.length ? profilePictures.map((picture, index) => <article key={`${picture.date_unixtime || picture.photo || index}`} className="overflow-hidden rounded-xl border border-gray-200 dark:border-slate-700">{picture.photo_url ? <img src={picture.photo_url} alt={`Profile picture from ${localDate(picture.date_unixtime || picture.date)}`} loading="lazy" className="aspect-square w-full object-cover" /> : <div className="flex aspect-square items-center justify-center bg-gray-100 text-sm text-gray-500 dark:bg-slate-800 dark:text-slate-400">Image not included</div>}<p className="px-3 py-2 text-sm text-gray-600 dark:text-slate-300">{localDate(picture.date_unixtime || picture.date)}</p></article>) : <p className="text-sm text-gray-500">No profile pictures in this export.</p>}</div>
          : active === 'profile_music' ? <div className="space-y-3">{profileMusic.length ? profileMusic.map((track, index) => <article key={`${track.id || index}`} className="rounded-xl border border-gray-200 p-4 dark:border-slate-700"><div className="mb-2"><h4 className="font-semibold text-gray-900 dark:text-slate-100">{track.title || track.file_name || 'Profile music'}</h4>{track.performer && <p className="text-sm text-gray-500 dark:text-slate-400">{track.performer}</p>}</div>{track.media_url ? <audio controls preload="none" className="w-full" src={track.media_url}>Audio playback is not supported by this browser.</audio> : <p className="text-sm text-gray-500 dark:text-slate-400">Audio file not included.</p>}</article>) : <p className="text-sm text-gray-500">No profile music in this export.</p>}</div>
          : active === 'contacts' ? <div>{rows.length > 0 && <div className="mb-3 flex justify-end"><button onClick={() => exportContactsToCsv(rows)} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"><Download className="h-4 w-4" />Export CSV</button></div>}<Records rows={rows || []} /></div>
          : active === 'frequent_contacts' ? <Records rows={sortedRows || []} sortableKey={hasRatings ? 'rating' : null} sortDirection={ratingDescending ? 'desc' : 'asc'} onSort={() => setRatingDescending(current => !current)} />
          : active === 'other_data' ? <div>{rows.length > 0 ? <Records rows={rows} /> : !hasOtherSpecialData ? <p className="text-sm text-gray-500">No data in this section.</p> : null}<ChangeLog entries={data?.changes_log} /><StickerPackList title="Created sticker packs" packs={createdStickerPacks} /><StickerPackList title="Installed sticker packs" packs={installedStickerPacks} /><DraftList drafts={drafts} /></div>
          : <Records rows={rows || []} />}
      </section>
    </div>
  </div></div>;
}
