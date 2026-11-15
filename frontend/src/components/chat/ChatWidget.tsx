"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Bot, User, Sparkles, RefreshCw } from "lucide-react";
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
}

const QUICK_PROMPTS = [
  "Tìm laptop học sinh sinh viên dưới 17 triệu",
  "Tư vấn laptop Gaming cấu hình khỏe tầm 25 triệu",
  "Laptop mỏng nhẹ văn phòng pin trâu",
  "Chính sách bảo hành và đổi trả tại Laptop88",
];

export default function ChatWidget() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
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
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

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
      // Send message to FastAPI chatbot through Next.js rewrites (/api/chat)
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: text,
        }),
      });

      if (!res.ok) {
        throw new Error("Không thể kết nối đến chatbot");
      }

      const data = await res.json();
      if (data.sessionId && !sessionId) {
        setSessionId(data.sessionId);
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
      // Fallback local smart response if chatbot service is not running yet
      setTimeout(() => {
        let fallbackReply = "Dạ, em đã nhận được yêu cầu của quý khách. Dưới đây là các cấu hình phù hợp nhất đang sẵn hàng tại Laptop88:";
        let matchedProducts: ChatProduct[] = [];

        const lower = text.toLowerCase();
        if (lower.includes("sinh viên") || lower.includes("văn phòng") || lower.includes("17 triệu") || lower.includes("dưới 17")) {
          fallbackReply = "Dạ, với nhu cầu học tập và văn phòng trong tầm giá 17 triệu, Laptop88 gợi ý cho quý khách 2 mẫu máy bán chạy nhất hiện tại:";
          matchedProducts = [
            {
              id: 1,
              name: "Dell 15 DC15250 53158LK (Core i5-1334U | RAM 8GB | SSD 512GB)",
              slug: "dell-15-dc15250-53158lk",
              price: 16990000,
            },
            {
              id: 2,
              name: "HP 15-FD2050WM (Ultra 5 225U | RAM 8GB | SSD 512GB)",
              slug: "hp-15-fd2050wm",
              price: 16990000,
            },
          ];
        } else if (lower.includes("gaming") || lower.includes("25 triệu") || lower.includes("đồ họa") || lower.includes("game")) {
          fallbackReply = "Dạ, nếu quý khách cần laptop Gaming hiệu năng cao trong tầm giá 25 triệu, Lenovo LOQ hiện là lựa chọn tối ưu số 1 phân khúc:";
          matchedProducts = [
            {
              id: 4,
              name: "Lenovo LOQ 15IRH11E (Core i5 205H | RAM 8GB | RTX 3050)",
              slug: "lenovo-loq-15irh11e",
              price: 25990000,
            },
          ];
        } else if (lower.includes("bảo hành") || lower.includes("đổi trả")) {
          fallbackReply = "Dạ về chính sách bảo hành và đổi trả tại Laptop88:\n• Bảo hành chính hãng 12 - 24 tháng theo tiêu chuẩn nhà sản xuất.\n• Đổi mới miễn phí trong 15 ngày đầu tiên nếu máy có lỗi phần cứng từ nhà sản xuất.\n• Miễn phí cài đặt phần mềm và vệ sinh tra keo tản nhiệt trọn đời máy tại Bệnh Viện Công Nghệ 88.";
        } else {
          fallbackReply = "Dạ, em xin gửi quý khách các mẫu laptop chính hãng nổi bật đang có ưu đãi tốt tại Laptop88:";
          matchedProducts = [
            {
              id: 3,
              name: "Lenovo IdeaPad Slim 3 16IAH8 (Core 5 120 | Màn 16 inch WUXGA)",
              slug: "lenovo-ideapad-slim-3-16iah8",
              price: 17990000,
            },
          ];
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
        setIsLoading(false);
      }, 500);
      return;
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <>
      {/* Floating Chat Button (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            suppressHydrationWarning
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 px-4 py-3 bg-[#ce181e] text-white rounded-full shadow-md hover:bg-[#b31419] transition-transform hover:scale-105 active:scale-95"
            aria-label="Mở khung chat tư vấn"
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-xs font-bold tracking-wide">Tư vấn AI</span>
          </button>
        )}
      </div>

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-[380px] sm:w-[420px] h-[580px] max-h-[85vh] bg-white border border-gray-300 rounded-lg shadow-xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-150">
          {/* Header */}
          <div className="bg-[#ce181e] text-white p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
                  <span>Trợ lý tư vấn Laptop88</span>
                  <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
                </div>
                <div className="text-[10px] text-white/80">Tư vấn sản phẩm & chính sách</div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded flex items-center justify-center hover:bg-white/20 text-white"
              title="Đóng chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-gray-50/50 text-xs">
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
                      <div className="text-[10px] font-bold text-gray-500 uppercase">
                        Sản phẩm đề xuất:
                      </div>
                      {m.products.map((prod) => (
                        <div
                          key={prod.id}
                          className="bg-gray-50 border border-gray-200 rounded p-2 flex items-center justify-between gap-2"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-gray-900 truncate text-[11px]">
                              {prod.name}
                            </div>
                            <div className="text-red-600 font-bold text-xs mt-0.5">
                              {formatPrice(prod.price)}
                            </div>
                          </div>
                          <Link
                            href={`/laptop/${prod.slug}`}
                            className="px-2 py-1 bg-white border border-gray-300 rounded text-[10px] font-semibold text-gray-700 hover:text-red-600 hover:border-red-500 shrink-0"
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

          {/* Quick Prompts */}
          <div className="p-2 border-t border-gray-200 bg-white">
            <div className="text-[10px] text-gray-500 font-medium mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-red-500" />
              <span>Gợi ý câu hỏi nhanh:</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 text-[11px] no-scrollbar">
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(prompt)}
                  className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md whitespace-nowrap text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-2.5 border-t border-gray-200 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về nhu cầu, ngân sách hoặc dòng máy..."
              className="flex-1 h-9 px-3 text-xs bg-gray-50 border border-gray-300 rounded-md focus:bg-white focus:outline-none focus:border-red-600"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="h-9 px-3 bg-[#ce181e] text-white rounded-md hover:bg-[#b31419] disabled:opacity-40 flex items-center justify-center"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
