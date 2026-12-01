import React, { useEffect, useRef, useState } from 'react';
import { TopBanner } from '../components/TopBanner';
import { useStore } from '../context/StoreContext';
import { I18N } from '../data/storeData';

export function ChatScreen() {
  const { language, currentUser, isLoggedIn, chatThreads, sendChatMessage, navigate } = useStore();
  const copy = I18N[language];

  const [activeThreadId, setActiveThreadId] = useState<string>('store');
  const [messageInput, setMessageInput] = useState('');
  const feedRef = useRef<HTMLDivElement>(null);

  const activeThread = chatThreads.find((t) => t.id === activeThreadId) || chatThreads[0];

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [activeThread?.messages.length, activeThreadId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    sendChatMessage(activeThread.id, messageInput);
    setMessageInput('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <TopBanner variant="chegunta" rightHint="none" />

      {/* Contextual Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant shadow-sm">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span className="font-label text-label-lg">
                {language === 'te' ? 'స్టోర్' : 'Store'}
              </span>
            </button>

            <div className="flex items-center gap-gutter-sm">
              <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  chat
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-light-on-surface tracking-tight">
                  {copy.chatHeaderTitle}
                </span>
                <span className="font-body text-label-md text-light-on-surface-variant">
                  {isLoggedIn && currentUser.name
                    ? `${currentUser.name} • ${copy.chatHeaderSub}`
                    : copy.chatHeaderSub}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('tracking')}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              local_shipping
            </span>
            <span className="font-label text-label-lg">Track #NGS-2026-1042</span>
          </button>
        </div>
      </header>

      {/* Main Chat Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
          {/* Left Sidebar: Conversations */}
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-light-outline-variant bg-light-surface-container-low flex flex-col">
            <div className="p-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <h1 className="font-headline text-headline-md text-light-on-surface">
                {copy.conversationsTitle}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">
                Store Open
              </span>
            </div>

            <div className="p-gutter-sm flex flex-col gap-gutter-xs">
              {chatThreads.map((t) => {
                const active = t.id === activeThread.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveThreadId(t.id)}
                    className={`w-full text-left p-gutter-sm rounded-lg border flex items-start gap-gutter-sm transition-colors duration-state-change ${
                      active
                        ? 'border-light-primary bg-light-surface-container-lowest'
                        : 'border-transparent hover:bg-light-surface-container-lowest'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {t.icon}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface truncate">
                          {language === 'te' ? t.teName : t.name}
                        </span>
                        <span className="font-mono text-mono-md text-light-on-surface-variant shrink-0">
                          {t.time}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant truncate">
                        {t.preview}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Panel: Active Chat Thread */}
          <section className="lg:col-span-8 flex flex-col bg-light-surface-container-lowest">
            {/* Active Contact Header */}
            <div className="p-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    {activeThread.icon}
                  </span>
                </div>
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {language === 'te' ? activeThread.teName : activeThread.name}
                  </h2>
                  <p className="font-body text-body-md text-success">{activeThread.status}</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
                <span className="font-label text-label-md text-light-on-surface-variant">Order:</span>
                <span className="font-mono text-mono-md text-light-primary">#NGS-2026-1042 • ₹545</span>
              </div>
            </div>

            {/* Messages Feed */}
            <div
              ref={feedRef}
              className="flex-1 p-gutter-md md:p-gutter-lg overflow-y-auto flex flex-col gap-gutter-md bg-light-surface max-h-[460px]"
            >
              {activeThread.messages.map((m, idx) => {
                const isMe = m.from === 'me';
                return (
                  <div
                    key={idx}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} gap-1`}
                  >
                    <div
                      className={`max-w-lg px-4 py-2.5 rounded-xl ${
                        isMe
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      <p className="font-body text-body-md text-pretty">{m.text}</p>
                    </div>
                    <span className="font-mono text-mono-md text-light-on-surface-variant px-1">
                      {m.time}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Quick Replies & Input Bar */}
            <div className="p-gutter-md border-t border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={() =>
                    sendChatMessage(activeThread.id, 'Where is my order #NGS-2026-1042?')
                  }
                  className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-md text-light-on-surface transition-colors duration-state-change"
                >
                  Where is my order?
                </button>
                <button
                  type="button"
                  onClick={() =>
                    sendChatMessage(
                      activeThread.id,
                      'Please call when you reach Hanuman Temple landmark.'
                    )
                  }
                  className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-md text-light-on-surface transition-colors duration-state-change"
                >
                  Call at landmark
                </button>
                <button
                  type="button"
                  onClick={() =>
                    sendChatMessage(activeThread.id, 'Is Surf Excel 1 kg back in stock?')
                  }
                  className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-md text-light-on-surface transition-colors duration-state-change"
                >
                  Check stock
                </button>
              </div>

              <form onSubmit={handleSend} className="flex items-center gap-gutter-sm">
                <label className="sr-only" htmlFor="chat-input">
                  Type your message
                </label>
                <input
                  id="chat-input"
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type your message to Nagaa General Store..."
                  className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change shrink-0"
                >
                  <span className="font-label text-label-lg">{copy.sendBtn}</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    send
                  </span>
                </button>
              </form>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
