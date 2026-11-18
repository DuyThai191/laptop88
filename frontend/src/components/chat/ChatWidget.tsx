"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Bot, User, Sparkles, RefreshCw, RotateCcw, Database } from "lucide-react";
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

export default function ChatWidget() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Xin chào quý khách! Em là Trợ lý tư vấn AI của Laptop88. Em có thể giúp quý khách tìm máy theo ngân sách, cấu hình (CPU, RAM, card đồ họa) hoặc giải đáp chính sách bảo hành, đổi trả. Quý khách đang quan tâm dòng máy nào ạ?",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    const savedSession = typeof window !== "undefined" ? localStorage.getItem("laptop88_chat_session_id") : null;
    if (savedSession) {
      setSessionId(savedSession);
    }
  }, []);

  // Tự động tải lại lịch sử tin nhắn từ MySQL khi mở khung chat
  useEffect(() => {
    if (!isOpen || !mounted) return;

    const restoreHistory = async () => {
      try {
        const storedSession = localStorage.getItem("laptop88_chat_session_id");
        let userId: number | undefined;
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          if (parsed.id || parsed.maKH) {
            userId = Number(parsed.id || parsed.maKH);
          }
        }

        if (!storedSession && !userId) return;

        setIsRestoring(true);
        const params = new URLSearchParams();
        if (storedSession) params.append("sessionId", storedSession);
        if (userId) params.append("userId", String(userId));

        const res = await fetch(`/api/chat/history?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          if (data.sessionId) {
            setSessionId(data.sessionId);
            localStorage.setItem("laptop88_chat_session_id", data.sessionId);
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
    try {
      let userId: number | undefined;
      const storedUser = typeof window !== "undefined" ? localStorage.getItem("user") : null;
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed.id || parsed.maKH) {
          userId = Number(parsed.id || parsed.maKH);
        }
      }

      const res = await fetch("/api/chat/new", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.sessionId) {
          setSessionId(data.sessionId);
          localStorage.setItem("laptop88_chat_session_id", data.sessionId);
        }
      }
    } catch {
      localStorage.removeItem("laptop88_chat_session_id");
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
    const text = textToSend || input.trim();
    if (!text || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput("");
    setIsLoading(true);

    try {
      let userId: number | undefined;
      try {
        const storedUser = typeof window !== "undefined" ? localStorage.getItem("user") : null;
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          if (parsed.id || parsed.maKH) {
            userId = Number(parsed.id || parsed.maKH);
          }
        }
      } catch {
        // ignore parse error
      }

      // Gửi tin nhắn tới Chatbot service qua Next.js rewrite (/api/chat)
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId,
          message: text,
        }),
      });

      if (!res.ok) {
        throw new Error("Không thể kết nối đến chatbot");
      }

      const data = await res.json();
      if (data.sessionId) {
        setSessionId(data.sessionId);
        localStorage.setItem("laptop88_chat_session_id", data.sessionId);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.reply || data.data?.reply || "Dạ em đã tìm thấy các mẫu phù hợp dưới đây ạ:",
          products: data.products || data.data?.products || [],
        },
      ]);
    } catch {
      // Fallback cục bộ nếu service Chatbot tạm thời chưa bật
      setTimeout(() => {
        let fallbackReply = "Dạ, em đã nhận được yêu cầu của quý khách. Dưới đây là các cấu hình phù hợp nhất đang sẵn hàng tại Laptop88:";
        let matchedProducts: ChatProduct[] = [];

        const lower = text.toLowerCase();
        if (lower.includes("gaming") || lower.includes("game") || lower.includes("25 triệu") || lower.includes("rtx")) {
          fallbackReply = "Dạ, với nhu cầu laptop Gaming hiệu năng cao, Lenovo LOQ và Acer Nitro V hiện là 2 lựa chọn tối ưu hàng đầu phân khúc:";
          matchedProducts = [
            {
              id: 4,
              name: "Lenovo LOQ 15IRH11E",
              slug: "lenovo-loq-15irh11e",
              price: 25990000,
              specs: "Core i5-12450H | 8GB | RTX 3050 6GB | 144Hz",
            },
            {
              id: 7,
              name: "Acer Nitro V 15",
              slug: "acer-nitro-v-15",
              price: 21990000,
              specs: "Core i5-13420H | 16GB | RTX 4050 6GB | 144Hz",
            },
          ];
        } else if (lower.includes("sinh viên") || lower.includes("văn phòng") || lower.includes("17 triệu") || lower.includes("dưới 17")) {
          fallbackReply = "Dạ, với nhu cầu học tập và văn phòng trong tầm giá 17 triệu, Laptop88 gợi ý cho quý khách 2 mẫu máy bán chạy nhất hiện tại:";
          matchedProducts = [
            {
              id: 1,
              name: "Dell 15 DC15250 53158LK",
              slug: "dell-15-dc15250-53158lk",
              price: 16990000,
              specs: "Core i5-1334U | 8GB | 512GB SSD | 15.6 inch FHD",
            },
            {
              id: 2,
              name: "HP 15-FD2050WM",
              slug: "hp-15-fd2050wm",
              price: 16990000,
              specs: "Intel Ultra 5 225U | 8GB | 512GB SSD | 15.6 inch",
            },
          ];
        } else if (lower.includes("bảo hành") || lower.includes("đổi trả")) {
          fallbackReply = "Dạ về chính sách bảo hành và đổi trả tại Laptop88:\n• Bảo hành chính hãng 12 - 24 tháng theo tiêu chuẩn nhà sản xuất.\n• Đổi mới miễn phí trong 15 ngày đầu tiên nếu máy có lỗi phần cứng từ nhà sản xuất.\n• Miễn phí cài đặt phần mềm và vệ sinh tra keo tản nhiệt trọn đời máy tại Bệnh Viện Công Nghệ 88.";
        } else {
          fallbackReply = "Dạ Laptop88 có đầy đủ các dòng laptop Gaming, văn phòng mỏng nhẹ từ Dell, HP, Lenovo, Asus, MSI. Quý khách dự định chi ngân sách khoảng bao nhiêu triệu hoặc dùng làm gì để em tư vấn chuẩn nhất ạ?";
        }

        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: fallbackReply,
            products: matchedProducts,
          },
        ]);
      }, 500);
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
                <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
                  <span>Trợ lý tư vấn Laptop88</span>
                  <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
                </div>
                <div className="text-[10px] text-white/80 flex items-center gap-1 mt-0.5">
                  <Database className="w-2.5 h-2.5 inline text-green-300" />
                  <span>Đồng bộ CSDL MySQL</span>
                  {sessionId && (
                    <span className="opacity-75">#{sessionId}</span>
                  )}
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
                  <div className="whitespace-pre-line">{m.content}</div>

                  {/* Recommended Products Cards */}
                  {m.products && m.products.length > 0 && (
                    <div className="mt-2.5 space-y-2 border-t border-gray-100 pt-2">
                      <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                        Sản phẩm đề xuất:
                      </div>
                      {m.products.map((prod) => (
                        <div
                          key={prod.id}
                          className="bg-gray-50 border border-gray-200 rounded p-2 flex items-center justify-between gap-2 hover:border-red-300 transition-colors"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-gray-900 truncate text-[11px]">
                              {prod.name}
                            </div>
                            {prod.specs && (
                              <div className="text-[10px] text-gray-500 truncate mt-0.5">
                                {prod.specs}
                              </div>
                            )}
                            <div className="text-red-600 font-bold text-xs mt-0.5">
                              {formatPrice(prod.price)}
                            </div>
                          </div>
                          <Link
                            href={`/laptop/${prod.slug}`}
                            className="px-2.5 py-1 bg-white border border-gray-300 rounded text-[10px] font-semibold text-gray-700 hover:text-white hover:bg-[#ce181e] hover:border-[#ce181e] shrink-0 transition-all shadow-xs"
                          >
                            Xem máy
                          </Link>
                        </div>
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
              <div className="flex items-center gap-2 text-gray-400 text-xs italic">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-600" />
                <span>Laptop88 đang tìm kiếm máy phù hợp...</span>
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
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Hỏi về nhu cầu, ngân sách hoặc dòng máy..."
                disabled={isLoading}
                className="flex-1 bg-gray-100 text-xs rounded-full px-3.5 py-2.5 outline-none focus:ring-1 focus:ring-[#ce181e] focus:bg-white border border-transparent focus:border-gray-200 transition-all"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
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
