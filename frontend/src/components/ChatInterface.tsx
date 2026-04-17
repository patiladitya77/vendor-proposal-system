"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const DotPattern = () => (
  <div className="absolute inset-0 h-full w-full bg-transparent bg-[radial-gradient(#2d3748,transparent_1px)] bg-size-[16px_16px]" />
);

const MagicCard = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "relative overflow-hidden rounded-2xl border border-gray-700 bg-gray-800/80 p-4 shadow-2xl backdrop-blur-sm",
      className,
    )}
  >
    <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_farthest-side_at_50%_50%,rgba(34,197,94,0.15),rgba(255,255,255,0))]"></div>
    {children}
  </div>
);

interface Message {
  role: "user" | "assistant";
  content: string | ComparisonResult;
  timestamp: Date;
}

interface ComparisonResult {
  comparisonId: string;
  proposals: ProposalData[];
}

interface ProposalData {
  fileName: string;
  vendorName?: string;
  price?: string;
  deliveryDate?: string;
  paymentTerms?: string;
  warranty?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`;
    }
  };

  const handleSendMessage = async (content: string) => {
    if (loading) return;

    const userMessage: Message = {
      role: "user",
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      const response = await fetch(`/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content }),
      });

      const data = await response.json();

      const assistantMessage: Message = {
        role: "assistant",
        content: data.response || data.error || "An unexpected error occurred.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        role: "assistant",
        content: "Network error. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    handleSendMessage(input);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex h-full flex-col bg-gray-900 text-white relative">
      <DotPattern />
      <div className="flex-1 overflow-y-auto p-6 space-y-8 z-10">
        <AnimatePresence>
          {messages.length === 0 ? (
            <WelcomeScreen setInput={setInput} />
          ) : (
            messages.map((msg, index) => (
              <ChatMessage key={index} message={msg} />
            ))
          )}
        </AnimatePresence>
        {loading && <LoadingIndicator />}
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t border-gray-700/60 bg-gray-900/50 backdrop-blur-lg p-4 z-10">
        <form
          onSubmit={handleSubmit}
          className="max-w-4xl mx-auto flex items-end gap-3"
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              adjustTextareaHeight();
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask about the proposals or request specific comparisons..."
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
            disabled={loading}
            rows={1}
          />
          <motion.button
            type="submit"
            disabled={loading || !input.trim()}
            className="w-12 h-12 rounded-xl flex items-center justify-center bg-green-500 text-white disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed transition-all"
            whileHover={{ scale: 1.1, backgroundColor: "#22c55e" }}
            whileTap={{ scale: 0.95 }}
          >
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full"
              />
            ) : (
              <SendIcon />
            )}
          </motion.button>
        </form>
        <p className="text-xs text-gray-500 mt-2 text-center flex items-center justify-center gap-2">
          <CornerDownLeftIcon /> Press Enter to send,{" "}
          <kbd className="font-sans">Shift + Enter</kbd> for a new line.
        </p>
      </div>
    </div>
  );
}

const WelcomeScreen = ({ setInput }: { setInput: (value: string) => void }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center h-full text-center space-y-6"
  >
    <div className="w-16 h-16 bg-linear-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
      <BotIcon />
    </div>
    <div>
      <h2 className="text-2xl font-bold text-white">
        Proposal Comparison Assistant
      </h2>
      <p className="text-gray-400 max-w-md mt-2">
        Upload vendor proposals to extract and compare key details automatically
      </p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl w-full pt-4">
      {[
        "Compare prices across all proposals",
        "Show delivery timelines",
        "Which vendor offers the best warranty?",
        "Export comparison as CSV",
      ].map((text, i) => (
        <motion.button
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 + 0.3 }}
          onClick={() => setInput(text)}
          className="p-3 text-left text-sm text-gray-300 bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700 rounded-lg transition-colors"
        >
          {text}
        </motion.button>
      ))}
    </div>
  </motion.div>
);

const ChatMessage = ({ message }: { message: Message }) => {
  const isUser = message.role === "user";
  const isComparison = typeof message.content === "object";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("flex items-start gap-3", isUser && "justify-end")}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-linear-to-br from-green-400 to-emerald-600 flex items-center justify-center shrink-0">
          <BotIcon size={18} />
        </div>
      )}
      <MagicCard
        className={cn(
          "max-w-2xl",
          isUser
            ? "bg-blue-600 text-white rounded-br-none"
            : "bg-gray-800 text-gray-200 rounded-bl-none border-gray-700",
        )}
      >
        {isComparison ? (
          <ComparisonTable data={message.content as ComparisonResult} />
        ) : (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content as string}
          </p>
        )}
      </MagicCard>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
          <UserIcon size={18} />
        </div>
      )}
    </motion.div>
  );
};

const ComparisonTable = ({ data }: { data: ComparisonResult }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-gray-700">
          <th className="text-left p-2 text-gray-400">Field</th>
          {data.proposals.map((proposal, idx) => (
            <th key={idx} className="text-left p-2 text-gray-300">
              {proposal.fileName}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr className="border-b border-gray-700/50">
          <td className="p-2 text-gray-400">Vendor</td>
          {data.proposals.map((p, idx) => (
            <td key={idx} className="p-2">
              {p.vendorName || "N/A"}
            </td>
          ))}
        </tr>
        <tr className="border-b border-gray-700/50">
          <td className="p-2 text-gray-400">Price</td>
          {data.proposals.map((p, idx) => (
            <td key={idx} className="p-2 font-semibold text-green-400">
              {p.price || "N/A"}
            </td>
          ))}
        </tr>
        <tr className="border-b border-gray-700/50">
          <td className="p-2 text-gray-400">Delivery</td>
          {data.proposals.map((p, idx) => (
            <td key={idx} className="p-2">
              {p.deliveryDate || "N/A"}
            </td>
          ))}
        </tr>
        <tr className="border-b border-gray-700/50">
          <td className="p-2 text-gray-400">Payment Terms</td>
          {data.proposals.map((p, idx) => (
            <td key={idx} className="p-2">
              {p.paymentTerms || "N/A"}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  </div>
);

const LoadingIndicator = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex items-start gap-3"
  >
    <div className="w-8 h-8 rounded-full bg-linear-to-br from-green-400 to-emerald-600 flex items-center justify-center shrink-0">
      <BotIcon size={18} />
    </div>
    <MagicCard className="bg-gray-800 text-gray-200 rounded-bl-none border-gray-700">
      <div className="flex items-center gap-2">
        {[0, 0.2, 0.4].map((delay, i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-green-400 rounded-full"
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity, delay }}
          />
        ))}
      </div>
    </MagicCard>
  </motion.div>
);

const BotIcon = ({ size = 32 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M12 8V4H8" />
    <rect width="16" height="12" x="4" y="8" rx="2" />
    <path d="M2 14h2M20 14h2M15 13v2M9 13v2" />
  </svg>
);

const UserIcon = ({ size = 24 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const SendIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);

const CornerDownLeftIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <polyline points="9 10 4 15 9 20" />
    <path d="M20 4v7a4 4 0 0 1-4 4H4" />
  </svg>
);
