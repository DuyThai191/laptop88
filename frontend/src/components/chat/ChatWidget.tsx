"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import { MessageSquare, X, Send, Bot, User, Sparkles, RefreshCw, RotateCcw, Laptop, ArrowRight } from "lucide-react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

interface ChatProduct {
  id: number;
  name: string;
  slug: string;
  price: number;
  specs?: string;
  imageUrl?: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: ChatProduct[];
  createdAt?: string;
}

const QUICK_PROMPTS = [
  "Tư vấn laptop Gaming cấu hình khỏe tầm 25 triệu",
  "Tìm laptop học sinh sinh viên dưới 17 triệu",
  "Laptop mỏng nhẹ văn phòng pin trâu",
  "Chính sách bảo hành và đổi trả tại Laptop88",
];

const DEFAULT_WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Xin chào quý khách! Em là Trợ lý tư vấn AI của Laptop88. Em có thể giúp quý khách tìm máy theo ngân sách, cấu hình (CPU, RAM, card đồ họa) hoặc giải đáp chính sách bảo hành, đổi trả. Quý khách đang quan tâm dòng máy nào ạ?",
};

function renderInlineBold(text: string, isUser: boolean): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={i}
          className={isUser ? "font-semibold" : "font-semibold text-gray-900"}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function renderFormattedMessage(content: string, isUser: boolean): ReactNode {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5 leading-relaxed break-words">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          return <div key={idx} className="h-0.5" />;
        }
        if (/^-{3,}$/.test(trimmed)) {
          return <hr key={idx} className="my-1.5 border-gray-200" />;
        }
        const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
        if (headingMatch) {
          return (
            <div
              key={idx}
              className={`font-bold text-[12px] pt-1 ${
                isUser ? "text-white" : "text-gray-900"
              }`}
            >
              {renderInlineBold(headingMatch[1], isUser)}
            </div>
          );
        }
        const bulletMatch = rawLine.match(/^(\s*)(?:[-*•])\s+(.+)$/);
        if (bulletMatch) {
          const isSub = bulletMatch[1].length >= 2;
          return (
            <div
              key={idx}
              className={`flex items-start gap-1.5 ${isSub ? "pl-3" : "pl-0.5"}`}
            >
              <span
                className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                  isUser ? "bg-white/80" : isSub ? "bg-gray-400" : "bg-[#ce181e]"
                }`}
              />
              <span className="flex-1">{renderInlineBold(bulletMatch[2], isUser)}</span>
            </div>
          );
        }
        const numberedMatch = trimmed.match(/^(\d+\.)\s+(.+)$/);
        if (numberedMatch) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pt-0.5">
              <span
                className={`font-bold shrink-0 ${
                  isUser ? "text-white" : "text-[#ce181e]"
                }`}
              >
                {numberedMatch[1]}
              </span>
              <span className="flex-1">{renderInlineBold(numberedMatch[2], isUser)}</span>
            </div>
          );
        }
        return <div key={idx}>{renderInlineBold(trimmed, isUser)}</div>;
      })}
    </div>
  );
}

export default function ChatWidget() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([DEFAULT_WELCOME_MESSAGE]);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getLoggedInUserId = (): number | null => {
    if (typeof window === "undefined") return null;
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed.id || parsed.maKH) {
          return Number(parsed.id || parsed.maKH);
        }
      }
    } catch {
      // ignore
    }
    return null;
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  // Tự động tải lại lịch sử tin nhắn từ MySQL khi mở khung chat (Chỉ áp dụng cho tài khoản đã đăng nhập)
  useEffect(() => {
    if (!isOpen || !mounted) return;

    const currentUid = getLoggedInUserId();

    // Khách vãng lai (chưa đăng nhập): Không lưu và không tải từ CSDL
    if (!currentUid) {
      setSessionId(null);
      setMessages([DEFAULT_WELCOME_MESSAGE]);
      return;
    }

    const restoreHistory = async () => {
      try {
        setIsRestoring(true);
        const storedSession = localStorage.getItem(`laptop88_chat_user_${currentUid}`);
        const params = new URLSearchParams();
        params.append("userId", String(currentUid));
        if (storedSession) params.append("sessionId", storedSession);

        const res = await fetch(`/api/chat/history?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          if (data.sessionId) {
            setSessionId(data.sessionId);
            localStorage.setItem(`laptop88_chat_user_${currentUid}`, data.sessionId);
          }
          if (data.messages && data.messages.length > 0) {
            setMessages([
              {
                id: "welcome",
                role: "assistant",
                content:
                  "Xin chào quý khách! Em là Trợ lý tư vấn AI của Laptop88. Dưới đây là lịch sử cuộc trò chuyện đã lưu của quý khách:",
              },
              ...data.messages.map((m: any) => ({
                id: m.id || String(Math.random()),
                role: m.role as "user" | "assistant",
                content: m.content,
                products: m.products || [],
                createdAt: m.createdAt,
              })),
            ]);
          } else {
            // Nếu tài khoản chưa có lịch sử chat trong CSDL
            setMessages([DEFAULT_WELCOME_MESSAGE]);
          }
        }
      } catch (err) {
        console.error("Lỗi khi tải lịch sử chat:", err);
      } finally {
        setIsRestoring(false);
      }
    };

    restoreHistory();
  }, [isOpen, mounted]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Tạo cuộc hội thoại mới sạch sẽ
  const handleNewConversation = async () => {
    const uid = getLoggedInUserId();
    try {
      if (uid) {
        const res = await fetch("/api/chat/new", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: uid }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.sessionId) {
            setSessionId(data.sessionId);
            localStorage.setItem(`laptop88_chat_user_${uid}`, data.sessionId);
          }
        }
      } else {
        setSessionId(null);
      }
    } catch {
      setSessionId(null);
    }

    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Dạ em đã tạo cuộc trò chuyện mới. Quý khách đang quan tâm dòng máy nào (Gaming, văn phòng, đồ họa) hay mức ngân sách bao nhiêu để em hỗ trợ ạ?",
      },
    ]);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend !== undefined ? textToSend.trim() : input.trim();
    if (isLoading) return;

    // Kiểm tra câu hỏi rỗng hoặc vượt quá độ dài cho phép
    if (!text || text.length > 1000) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: "Vui lòng nhập câu hỏi hợp lệ",
        },
      ]);
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };

    // Đóng gói tối đa 5 tin nhắn gần nhất làm bộ nhớ ngữ cảnh hội thoại
    const historyPayload = messages
      .filter((m) => m.id !== "welcome" && m.content)
      .slice(-5)
      .map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.content,
      }));

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput("");
    setIsLoading(true);

    try {
      const uid = getLoggedInUserId();

      // Gửi tin nhắn tới Chatbot service kèm lịch sử ngữ cảnh
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: uid ? sessionId : undefined,
          userId: uid || undefined,
          message: text,
          history: historyPayload,
        }),
      });

      if (!res.ok) {
        throw new Error("Không thể kết nối đến chatbot");
      }

      const data = await res.json();
      if (data.sessionId && uid) {
        setSessionId(data.sessionId);
        localStorage.setItem(`laptop88_chat_user_${uid}`, data.sessionId);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.reply || data.data?.reply || "Chatbot đang bận, vui lòng thử lại sau",
          products: data.products || data.data?.products || [],
        },
      ]);
    } catch (err) {
      console.error("[ChatWidget] Lỗi kết nối Chatbot:", err);
      // Phản hồi khi mất kết nối đến chatbot service
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: "Chatbot đang bận, vui lòng thử lại sau",
            products: [],
          },
        ]);
      }, 300);
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <>
      {/* Floating Toggle Button */}
      <div className="fixed bottom-5 right-5 z-40">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 bg-[#ce181e] hover:bg-[#b01419] text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
            aria-label="Mở khung chat tư vấn AI"
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-xs font-bold tracking-wide">Tư vấn AI</span>
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          </button>
        )}
      </div>

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-[380px] sm:w-[420px] h-[580px] max-h-[85vh] bg-white border border-gray-300 rounded-lg shadow-xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-150">
          {/* Header */}
          <div className="bg-[#ce181e] text-white p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-xs font-bold leading-tight">
                  Trợ lý tư vấn Laptop88
                </div>
                <div className="text-[10px] text-white/90 flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full inline-block ${
                      isLoading ? "bg-amber-300 animate-pulse" : "bg-green-400"
                    }`}
                  />
                  <span>{isLoading ? "Đang soạn tin..." : "Đang hoạt động"}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleNewConversation}
                className="px-2 py-1 bg-white/15 hover:bg-white/25 rounded text-[10px] font-semibold text-white flex items-center gap-1 transition-colors"
                title="Bắt đầu cuộc trò chuyện mới"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Hội thoại mới</span>
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded flex items-center justify-center hover:bg-white/20 text-white"
                title="Đóng chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-gray-50/50 text-xs">
            {isRestoring && (
              <div className="text-center text-gray-400 text-[11px] py-1 italic flex items-center justify-center gap-1.5">
                <RefreshCw className="w-3 h-3 animate-spin text-red-600" />
                Đang tải lại lịch sử hội thoại...
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-md px-3 py-2 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#ce181e] text-white"
                      : "bg-white border border-gray-200 text-gray-800 shadow-xs"
                  }`}
                >
                  {renderFormattedMessage(m.content, m.role === "user")}

                  {/* Recommended Products Cards */}
                  {m.products && m.products.length > 0 && (
                    <div className="mt-2.5 space-y-2 border-t border-gray-100 pt-2.5">
                      <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                        Sản phẩm đề xuất
                      </div>
                      {m.products.map((prod) => (
                        <Link
                          key={prod.id}
                          href={`/laptop/${prod.slug}`}
                          className="group bg-gray-50 hover:bg-white border border-gray-200 hover:border-[#ce181e]/60 rounded-md p-2 flex items-center gap-2.5 transition-all"
                        >
                          <div className="w-14 h-14 rounded-md bg-white border border-gray-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                            {prod.imageUrl && !failedImages[prod.id] ? (
                              <img
                                src={prod.imageUrl}
                                alt={prod.name}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-150"
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [prod.id]: true }))
                                }
                              />
                            ) : (
                              <Laptop className="w-6 h-6 text-gray-300" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-gray-900 group-hover:text-[#ce181e] transition-colors text-[11px] leading-snug line-clamp-2">
                              {prod.name}
                            </div>
                            {prod.specs && (
                              <div className="text-[10px] text-gray-500 truncate mt-0.5">
                                {prod.specs}
                              </div>
                            )}
                            <div className="flex items-center justify-between gap-2 mt-1">
                              <span className="text-[#ce181e] font-bold text-xs">
                                {formatPrice(prod.price)}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-gray-600 group-hover:text-[#ce181e] shrink-0 transition-colors">
                                Xem chi tiết
                                <ArrowRight className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {m.role === "user" && (
                  <div className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-white border border-gray-200 rounded-md px-3 py-2 shadow-xs flex items-center gap-2 text-gray-500">
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ce181e] animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ce181e] animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ce181e] animate-bounce" />
                  </div>
                  <span className="text-[11px] font-medium text-gray-600">
                    Trợ lý đang phản hồi...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-3 py-1.5 border-t border-gray-100 bg-white">
            <div className="text-[10px] text-gray-400 flex items-center gap-1 mb-1">
              <Sparkles className="w-3 h-3 text-[#ce181e]" />
              <span>Gợi ý câu hỏi nhanh:</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(prompt)}
                  disabled={isLoading}
                  className="whitespace-nowrap px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-[10px] transition-colors border border-gray-200 shrink-0"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Footer */}
          <div className="p-3 border-t border-gray-200 bg-white">
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                name="message"
                maxLength={1000}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Hỏi về nhu cầu, ngân sách hoặc dòng máy..."
                disabled={isLoading}
                className="flex-1 bg-gray-100 text-xs rounded-full px-3.5 py-2.5 outline-none focus:ring-1 focus:ring-[#ce181e] focus:bg-white border border-transparent focus:border-gray-200 transition-all"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="w-8 h-8 rounded-full bg-[#ce181e] hover:bg-[#b01419] disabled:bg-gray-300 text-white flex items-center justify-center shrink-0 transition-colors shadow-xs"
                title="Gửi câu hỏi"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
