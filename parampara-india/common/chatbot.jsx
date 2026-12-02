"use client";

import { useEffect, useId, useRef, useState } from "react";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { CONTACT_EMAIL, PHONES } from "@/data/site";

const steps = [
  {
    id: 1,
    bot: "Hi, welcome to Parampara India. We build smokeless wood gasifier stoves — no smoke. What are you looking for?",
    options: [
      "Home Cooking",
      "Commercial Kitchen",
      "Hotel / Canteen",
      "Prices",
      "Book free demo",
      "Which stove for me?",
    ],
  },
  {
    id: 2,
    bot: "May I know your name?",
    field: "name",
  },
  {
    id: 3,
    bot: "Please share your mobile number.",
    field: "phone",
  },
  {
    id: 4,
    bot: "Thank you. Our team will contact you shortly.",
  },
];

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none">
      <path
        d="M6 16.5 4 20l3.8-1.4A8 8 0 1 0 6 16.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9 11h.01M12 11h.01M15 11h.01"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ChatBot() {
  const panelId = useId();
  const titleId = useId();
  const panelRef = useRef(null);
  const bubbleRef = useRef(null);
  const threadRef = useRef(null);
  const safeProbeRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [present, setPresent] = useState(false);
  const [step, setStep] = useState(0);
  const [messages, setMessages] = useState([]);
  const [form, setForm] = useState({ interest: "", name: "", phone: "" });
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [compact, setCompact] = useState(false);
  const [pulse, setPulse] = useState(true);
  const [desktop, setDesktop] = useState(false);

  const current = steps[step];

  const sendLead = async (data) => {
    try {
      const message = `📢 New Lead from Chatbot
Name: ${data.name}
Phone: ${data.phone}
Interest: ${data.interest}`;

      const waLink = getWhatsAppLink({ message });

      window.open(waLink, "_blank");
    } catch (error) {
      console.error("Error sending lead to WhatsApp:", error);
    }
  };

  const handleSend = async (value) => {
    const userMessage = value || input;
    if (!userMessage) return;

    setMessages((m) => [...m, { from: "user", text: userMessage }]);
    setInput("");

    if (current.options) {
      setForm({ ...form, interest: userMessage });
    } else if (current.field) {
      setForm({ ...form, [current.field]: userMessage });
    }

    const nextStep = step + 1;
    setTyping(true);
    setTimeout(async () => {
      setTyping(false);
      setMessages((m) => [...m, { from: "bot", text: steps[nextStep]?.bot }]);
      setStep(nextStep);

      if (nextStep === steps.length - 1) {
        await sendLead({ ...form, [current.field]: userMessage });
      }
    }, 500);
  };

  const openChat = () => {
    setPulse(false);
    setOpen(true);
    setPresent(true);
    if (messages.length === 0) {
      setMessages([{ from: "bot", text: steps[0].bot }]);
    }
  };

  const closeChat = () => {
    setOpen(false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setPresent(false);
      bubbleRef.current?.focus();
      return;
    }
    window.setTimeout(() => {
      setPresent(false);
      bubbleRef.current?.focus();
    }, 220);
  };

  useEffect(() => {
    const stop = window.setTimeout(() => setPulse(false), 4800);
    return () => window.clearTimeout(stop);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const apply = () => setDesktop(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const place = () => {
      const safe = safeProbeRef.current?.offsetHeight || 0;
      const sticky = document.querySelector("[data-sticky-cta]");
      const stickyBox = sticky?.getBoundingClientRect();
      const stickyH =
        stickyBox && stickyBox.height > 0 && stickyBox.bottom > 0 ? Math.ceil(stickyBox.height) : 0;
      const video = document.querySelector("[data-floating-video]");
      const videoBox = video?.getBoundingClientRect();
      let right = 16;
      if (videoBox && videoBox.width > 40 && videoBox.bottom > window.innerHeight - 120) {
        right = Math.ceil(window.innerWidth - videoBox.left + 12);
      }
      let bottom = stickyH > 0 ? stickyH + 12 : 16 + safe;
      const footer = document.querySelector("footer");
      if (footer) {
        const rect = footer.getBoundingClientRect();
        const vh = window.innerHeight;
        if (rect.top < vh - 8) {
          bottom = Math.max(bottom, Math.ceil(vh - rect.top + 12));
        }
      }
      const maxBottom = Math.max(16, window.innerHeight - 140);
      const bubbleWidth = compact ? 56 : 188;
      right = Math.min(right, Math.max(12, window.innerWidth - bubbleWidth - 8));
      const blockHeight = open ? Math.min(panelRef.current?.offsetHeight || 420, 520) : 56;
      const blockWidth = open && window.innerWidth >= 768 ? 352 : bubbleWidth;
      const ctas = [...document.querySelectorAll("a, button")].filter((el) => {
        if (panelRef.current?.contains(el) || bubbleRef.current?.contains(el)) return false;
        const rect = el.getBoundingClientRect();
        if (rect.width < 36 || rect.height < 32) return false;
        if (rect.top < 72 || rect.bottom < 0 || rect.top > window.innerHeight) return false;
        return true;
      });
      for (let guard = 0; guard < 16; guard += 1) {
        const boxBottom = window.innerHeight - bottom;
        const boxTop = boxBottom - blockHeight;
        const boxRight = window.innerWidth - right;
        const boxLeft = boxRight - blockWidth;
        const hit = ctas.some((el) => {
          const rect = el.getBoundingClientRect();
          return (
            boxRight > rect.left + 6 &&
            boxLeft < rect.right - 6 &&
            boxBottom > rect.top + 6 &&
            boxTop < rect.bottom - 6
          );
        });
        if (!hit || bottom >= maxBottom) break;
        bottom = Math.min(maxBottom, bottom + 32);
      }
      document.documentElement.style.setProperty(
        "--chat-bottom",
        `${Math.min(bottom, maxBottom)}px`
      );
      document.documentElement.style.setProperty("--chat-right", `${right}px`);
    };

    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    const footer = document.querySelector("footer");
    const observer = new IntersectionObserver(place, { threshold: [0, 0.01, 0.25, 1] });
    if (footer) observer.observe(footer);
    const sticky = document.querySelector("[data-sticky-cta]");
    const stickyObserver = new ResizeObserver(place);
    if (sticky) stickyObserver.observe(sticky);
    return () => {
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      observer.disconnect();
      stickyObserver.disconnect();
    };
  }, [compact, open]);

  useEffect(() => {
    if (!open || !panelRef.current) return undefined;
    const panel = panelRef.current;
    const previously = document.activeElement;
    const focusables = () =>
      [...panel.querySelectorAll("button, a, input, [tabindex]:not([tabindex='-1'])")].filter(
        (el) => !el.hasAttribute("disabled")
      );
    focusables()[0]?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeChat();
        return;
      }
      if (event.key !== "Tab") return;
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (previously && previously.focus) previously.focus();
    };
  }, [open]);

  useEffect(() => {
    const node = threadRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, typing, open]);

  const finished = step >= steps.length - 1 && messages.some((item) => item.text === steps[3].bot);

  return (
    <>
      <div
        ref={safeProbeRef}
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 h-[env(safe-area-inset-bottom)] w-px"
      />

      <button
        ref={bubbleRef}
        type="button"
        onClick={openChat}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={compact ? "Ask about stoves" : undefined}
        style={{
          bottom: "var(--chat-bottom, calc(16px + env(safe-area-inset-bottom)))",
          right: "var(--chat-right, 16px)",
        }}
        className={`fixed z-[80] inline-flex min-h-11 items-center rounded-full bg-[conic-gradient(from_140deg,#ffc14d,#ff5a1f,#fff6d8,#ff5a1f,#ffc14d)] p-[1.5px] text-white shadow-[0_10px_30px_rgba(255,90,20,0.28)] ${
          pulse && !open ? "chat-pulse" : ""
        }`}
      >
        <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#14080c]/85 px-3">
          <ChatIcon />
          <span className={compact ? "sr-only" : "pr-1 text-sm font-semibold"}>
            Ask about stoves
          </span>
        </span>
      </button>

      {present && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          style={{
            bottom: desktop
              ? "calc(var(--chat-bottom, 16px) + 4.25rem)"
              : "var(--chat-bottom, calc(16px + env(safe-area-inset-bottom)))",
            right: desktop ? "var(--chat-right, 16px)" : "0.75rem",
            left: desktop ? "auto" : "0.75rem",
            width: desktop ? "22rem" : "auto",
            maxHeight: "min(32rem, calc(100dvh - var(--chat-bottom, 16px) - 4.5rem))",
          }}
          className={`chat-panel fixed z-[80] flex flex-col overflow-hidden border border-white/15 bg-[#14080c]/92 text-[#fff8f2] shadow-[0_18px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl ${
            desktop ? "rounded-3xl" : "rounded-t-3xl"
          } ${open ? "" : "pointer-events-none opacity-0"}`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
            <div>
              <p id={titleId} className="text-sm font-semibold text-white">
                Parampara Assistant
              </p>
              <p className="text-xs text-[#f6e4d4]">Smokeless wood gasifier stoves</p>
            </div>
            <button
              type="button"
              onClick={closeChat}
              aria-label="Close chat"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10"
            >
              ✕
            </button>
          </div>

          <div
            ref={threadRef}
            className="flex-1 space-y-2 overflow-y-auto px-4 py-3 text-sm"
            aria-live="polite"
          >
            {messages.map((item, index) => (
              <div
                key={`${item.from}-${index}`}
                className={`chat-line max-w-[85%] rounded-2xl px-3 py-2 ${
                  item.from === "bot"
                    ? "bg-white/10 text-[#fff8f2]"
                    : "ml-auto bg-[#ffc14d] text-[#1a0b08]"
                }`}
              >
                {item.text}
              </div>
            ))}
            {typing && (
              <div
                className="flex w-16 items-center gap-1 rounded-2xl bg-white/10 px-3 py-3"
                aria-label="Assistant is typing"
              >
                <span className="chat-dot h-1.5 w-1.5 rounded-full bg-[#ffc14d]" />
                <span className="chat-dot h-1.5 w-1.5 rounded-full bg-[#ffc14d] [animation-delay:160ms]" />
                <span className="chat-dot h-1.5 w-1.5 rounded-full bg-[#ffc14d] [animation-delay:320ms]" />
              </div>
            )}
          </div>

          <div className="border-t border-white/10 p-3">
            {current?.options && !finished ? (
              <div className="flex flex-wrap gap-2">
                {current.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSend(opt)}
                    className="inline-flex min-h-11 items-center rounded-full border border-[#ffc14d]/40 bg-[#ffc14d]/10 px-3 text-xs font-semibold text-[#ffe7b0] hover:bg-[#ffc14d]/20"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : finished ? (
              <p className="text-xs leading-relaxed text-[#f6e4d4]">
                {PHONES[0].display} · {PHONES[1].display}
                <br />
                <a className="underline-offset-2 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
              </p>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  handleSend();
                }}
              >
                <label className="sr-only" htmlFor={`${panelId}-input`}>
                  Your reply
                </label>
                <input
                  id={`${panelId}-input`}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={current?.field === "phone" ? "Mobile number" : "Type here"}
                  className="min-h-11 w-full rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white outline-none placeholder:text-[#f6e4d4]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffc14d]"
                />
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
