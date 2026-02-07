'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import { MessageSquare, X, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RequirementsAnalysis {
  completenessScore: number;
  missingAreas: string[];
  suggestedQuestions: string[];
  refinedDescription: string;
  detectedCategory: string;
  detectedFeatures: string[];
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AIAssistantProps {
  projectContext?: string;
  onRequirementsUpdate?: (analysis: RequirementsAnalysis) => void;
}

const INITIAL_MESSAGE: ChatMessage = {
  role: 'assistant',
  content:
    "Hi! I'm the Chinstrap Tech AI assistant. Tell me about the software project you have in mind, and I'll help you refine your requirements and give you a sense of what it might cost.",
};

export default function AIAssistant({
  projectContext,
  onRequirementsUpdate,
}: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to the bottom when messages change or loading state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Focus the input when the panel opens
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  function buildConversationHistory(msgs: ChatMessage[]): string {
    return msgs
      .map((m) =>
        m.role === 'user' ? `User: ${m.content}` : `Assistant: ${m.content}`
      )
      .join('\n');
  }

  function getUserMessageCount(msgs: ChatMessage[]): number {
    return msgs.filter((m) => m.role === 'user').length;
  }

  function getAllUserMessages(msgs: ChatMessage[]): string {
    return msgs
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join('\n\n');
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();

    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: trimmed };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          projectContext,
          conversationHistory: buildConversationHistory(updatedMessages),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.response || data.message || 'Sorry, I could not generate a response.',
      };

      const messagesWithReply = [...updatedMessages, assistantMessage];
      setMessages(messagesWithReply);

      // After every 3 user messages, trigger requirements analysis
      const userCount = getUserMessageCount(messagesWithReply);
      if (userCount > 0 && userCount % 3 === 0 && onRequirementsUpdate) {
        try {
          const analyzeResponse = await fetch('/api/ai/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              description: getAllUserMessages(messagesWithReply),
            }),
          });

          if (analyzeResponse.ok) {
            const analysis: RequirementsAnalysis = await analyzeResponse.json();
            onRequirementsUpdate(analysis);
          }
        } catch {
          // Silently handle analysis errors so the chat continues working
        }
      }
    } catch {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content:
          "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {/* Floating chat toggle button */}
      <Button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg transition-all duration-300 hover:scale-105 ${
          isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'
        }`}
        aria-label="Open AI assistant chat"
      >
        <MessageSquare className="h-6 w-6" />
      </Button>

      {/* Chat panel */}
      <div
        className={`fixed bottom-0 right-0 z-50 flex flex-col bg-white shadow-2xl transition-all duration-300 ease-in-out sm:bottom-6 sm:right-6 sm:rounded-2xl ${
          isOpen
            ? 'w-full h-full sm:w-96 sm:h-[500px] opacity-100 translate-y-0'
            : 'w-full sm:w-96 h-0 sm:h-0 opacity-0 translate-y-4 pointer-events-none'
        }`}
        role="dialog"
        aria-label="AI Project Assistant"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-blue-600 px-4 py-3 text-white sm:rounded-t-2xl">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            <h2 className="text-sm font-semibold">AI Project Assistant</h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1 transition-colors hover:bg-blue-700"
            aria-label="Close chat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-md'
                    : 'bg-gray-100 text-gray-800 rounded-bl-md'
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-gray-100 px-4 py-3">
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:300ms]" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-gray-200 bg-white px-4 py-3 sm:rounded-b-2xl"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your project..."
            disabled={isLoading}
            className="flex-1 rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
          />
          <Button
            type="submit"
            size="icon"
            disabled={isLoading || !input.trim()}
            className="h-10 w-10 shrink-0 rounded-xl"
            aria-label="Send message"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>
      </div>
    </>
  );
}
