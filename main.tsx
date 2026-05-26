import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, TripState } from "../types";
import { MessageSquare, Send, Bot, Sparkles, User, RefreshCw } from "lucide-react";

interface GroupChatModuleProps {
  currentTrip: TripState;
  messages: ChatMessage[];
  onSendMessage: (msg: Omit<ChatMessage, "id" | "timestamp">) => void;
  onAskAI: (messages: ChatMessage[]) => Promise<void>;
  isAILoading: boolean;
}

export default function GroupChatModule({
  currentTrip,
  messages,
  onSendMessage,
  onAskAI,
  isAILoading
}: GroupChatModuleProps) {
  const [inputText, setInputText] = useState<string>("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAILoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    // Send user message
    onSendMessage({
      sender: "Yo",
      text: inputText.trim()
    });

    const typedText = inputText.trim();
    setInputText("");

    // Simulate direct response or offer to consult AI if desired
    if (typedText.toLowerCase().includes("ayuda") || typedText.toLowerCase().includes("guia") || typedText.toLowerCase().includes("ia") || typedText.toLowerCase().includes("cómo") || typedText.toLowerCase().includes("donde")) {
      setTimeout(() => {
        // Trigger automated AI answer
        const updatedMsgs = [
          ...messages,
          { id: Date.now().toString(), sender: "Yo", text: typedText, timestamp: new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'}) }
        ];
        onAskAI(updatedMsgs);
      }, 800);
    } else {
      // Simulate random funny response from Lucas or Sofi
      setTimeout(() => {
        const friends = currentTrip.companions.length > 0 ? currentTrip.companions : ["Lucas", "Sofi", "Dani"];
        const randomFriend = friends[Math.floor(Math.random() * friends.length)];
        const comments = [
          "¡De acuerdo con eso totalmente!",
          "¿De verdad? Ja, ja. Me convence el plan.",
          "Apúntalo en el itinerario antes de que nos olvidemos.",
          "Oye, ¿y quién se encarga de pagar eso? 🤔",
          "¡Planazo total amigos!"
        ];
        onSendMessage({
          sender: randomFriend,
          text: comments[Math.floor(Math.random() * comments.length)]
        });
      }, 1500);
    }
  };

  const handleAskAIPress = () => {
    if (!isAILoading) {
      onAskAI(messages);
    }
  };

  return (
    <div id="group-chat-module" className="bg-editorial-charcoal border border-editorial-charcoal rounded-none p-6 text-white flex flex-col h-[520px]">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-none bg-white/5 border border-white/10 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-editorial-ochre" />
          </div>
          <div>
            <span className="text-[9px] font-mono text-editorial-ochre font-bold uppercase tracking-widest block">Mesa de Planificación</span>
            <h3 className="text-sm font-serif italic font-bold text-white leading-tight">Chat del Grupo</h3>
          </div>
        </div>
        <button
          id="btn-ask-ai-guide"
          onClick={handleAskAIPress}
          disabled={isAILoading}
          className="flex items-center gap-1.5 border border-editorial-ochre text-editorial-ochre hover:bg-editorial-ochre hover:text-white disabled:border-white/20 disabled:text-white/40 font-mono font-bold text-[9px] uppercase tracking-widest px-3.5 py-2 rounded-none transition-all active:scale-95"
        >
          {isAILoading ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Bot className="w-3.5 h-3.5" />
          )}
          Consultar Guía IA
        </button>
      </div>

      <p className="text-[10px] text-white/70 font-serif italic mb-4 bg-white/5 p-3 rounded-none border border-white/10">
        💡 Escribe dudas ("¿qué meter en la maleta?", "¿qué cenar?") y pulsa <span className="text-editorial-ochre font-bold uppercase">Consultar Guía IA</span> para que el asesor turístico de Inteligencia Artificial responda en vivo.
      </p>

      {/* Message Feed Canvas */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-thin scrollbar-thumb-white/15">
        {messages.map((msg) => {
          const isMe = msg.sender === "Yo";
          const isAI = msg.sender === "AI Guide";
          
          return (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
            >
              {/* Sender Name and Avatar */}
              <div className="flex items-center gap-1.5 mb-1.5">
                {isAI ? (
                  <Sparkles className="w-3 h-3 text-editorial-ochre" />
                ) : (
                  <div className={`w-1.5 h-1.5 rounded-full ${isMe ? "bg-editorial-ochre" : "bg-white/60"}`} />
                )}
                <span className="text-[9px] font-mono tracking-wider font-bold text-white/50 lowercase">{msg.sender}</span>
                <span className="text-[8px] text-white/30 font-mono">{msg.timestamp}</span>
              </div>

              {/* Text Bubble */}
              <div
                className={`p-3 rounded-none text-xs font-serif italic leading-relaxed border ${
                  isMe
                    ? "bg-editorial-cream border-editorial-cream text-editorial-charcoal"
                    : isAI
                    ? "bg-editorial-ochre/20 border-editorial-ochre/30 text-white"
                    : "bg-white/10 border-white/5 text-slate-100"
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}

        {isAILoading && (
          <div className="flex flex-col mr-auto max-w-[80%] items-start">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Bot className="w-3.5 h-3.5 text-editorial-ochre animate-pulse" />
              <span className="text-[9px] font-mono text-editorial-ochre font-bold uppercase tracking-widest">Guía Turística IA respondiendo...</span>
            </div>
            <div className="flex gap-1.5 p-3 rounded-none bg-white/5 border border-white/10">
              <span className="w-1.5 h-1.5 bg-[#C48F56] animate-bounce" />
              <span className="w-1.5 h-1.5 bg-editorial-ochre animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 bg-white animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Tray */}
      <form onSubmit={handleSubmit} className="flex gap-2.5 mt-auto">
        <input
          id="chat-input-field"
          type="text"
          placeholder="Escribe un mensaje al grupo..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 bg-white/5 border border-white/10 rounded-none px-4 py-3 text-xs font-serif italic focus:outline-none focus:border-editorial-ochre transition-all placeholder-white/30 text-white"
        />
        <button
          id="btn-send-message"
          type="submit"
          disabled={!inputText.trim()}
          className="bg-editorial-ochre hover:bg-editorial-ochre/80 text-white disabled:bg-white/5 disabled:text-white/20 p-3 rounded-none transition-all flex items-center justify-center active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
