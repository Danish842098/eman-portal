import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip } from 'lucide-react';
import { useCases, useMessages, useSendMessage } from '../../hooks/useQueries';
import { useAuthStore } from '../../stores/authStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { format } from 'date-fns';

export function PortalMessages() {
  const { user } = useAuthStore();
  const { data: cases } = useCases();
  const myCase = cases?.[0];
  const { data: messages, isLoading } = useMessages(myCase?.id, false);
  const sendMessage = useSendMessage();
  const [body, setBody] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!body.trim() || !myCase) return;
    sendMessage.mutate(
      { caseId: myCase.id, body: body.trim(), isInternal: false },
      { onSuccess: () => setBody('') }
    );
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-serif text-2xl text-gray-900">Messages</h1>
          <p className="text-sm text-stone-500 mt-1">
            Communication with your attorney
          </p>
        </div>
      </div>

      {/* Chat area */}
      <div className="card flex-1 flex flex-col !p-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {!messages || messages.length === 0 ? (
            <EmptyState
              title="No messages yet"
              description="Send your first message to your attorney."
            />
          ) : (
            messages.map((msg: any) => {
              const isMe = msg.senderId === user?.id;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[70%] ${isMe ? 'order-2' : ''}`}>
                    <div className="flex items-center gap-2 mb-1">
                      {!isMe && (
                        <div className="w-6 h-6 rounded-full bg-navy-700 flex items-center justify-center text-white text-[10px] font-medium">
                          {msg.senderName?.charAt(0) || '?'}
                        </div>
                      )}
                      <span className="text-xs text-stone-400">
                        {msg.senderName}
                        {' · '}
                        {format(new Date(msg.createdAt), 'MMM d, h:mm a')}
                      </span>
                    </div>
                    <div
                      className={`px-4 py-3 rounded-2xl text-sm ${
                        isMe
                          ? 'bg-navy-700 text-white rounded-br-md'
                          : 'bg-stone-100 text-gray-900 rounded-bl-md'
                      }`}
                    >
                      {msg.body}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Composer */}
        <div className="border-t border-stone-200 p-4">
          <div className="flex items-end gap-3">
            <button className="btn-ghost !p-2 shrink-0 mb-0.5" title="Attach file">
              <Paperclip className="w-4 h-4" />
            </button>
            <textarea
              className="input resize-none min-h-[42px] max-h-32"
              placeholder="Type a message..."
              rows={1}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <button
              className="btn-teal !p-2.5 shrink-0 mb-0.5"
              onClick={handleSend}
              disabled={!body.trim() || sendMessage.isPending}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
