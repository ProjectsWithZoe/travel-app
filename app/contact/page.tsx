"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

type Status = "idle" | "loading" | "success" | "error";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setStatus("success");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      console.error("[Contact] Submit error:", err);
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  const inputClass =
    "w-full bg-transparent border-b border-border py-3 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-foreground/40 transition-colors duration-200 font-light";

  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Page Hero */}
      <section className="pt-40 pb-16 px-6 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <p className="text-[10px] tracking-[0.35em] uppercase text-muted-foreground mb-4">
            Get in Touch
          </p>
          <h1 className="font-[family-name:var(--font-playfair)] text-4xl md:text-6xl font-light text-foreground leading-tight">
            Contact
          </h1>
        </div>
      </section>

      {/* Form */}
      <section className="flex-1 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex gap-16">
            {/* Left label column */}
            <div className="w-52 shrink-0 pt-1">
              <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
                Send a Message
              </p>
            </div>

            {/* Form */}
            <div className="flex-1 max-w-xl">
              {status === "success" ? (
                <div className="py-12">
                  <div className="h-px w-12 bg-foreground/20 mb-8" />
                  <p className="font-[family-name:var(--font-playfair)] italic text-2xl text-foreground mb-3">
                    Message sent.
                  </p>
                  <p className="text-sm text-muted-foreground font-light leading-relaxed">
                    Thank you for reaching out. We&rsquo;ll be in touch shortly.
                    (This is a demo)
                  </p>
                  <button
                    onClick={() => setStatus("idle")}
                    className="mt-8 text-[11px] tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors border-b border-transparent hover:border-foreground/30 pb-0.5"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                <p className="text-[11px] tracking-[0.15em] uppercase text-muted-foreground/60 border border-border px-4 py-2.5 mb-2">
                Demo — submissions are not delivered
              </p>

              <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground block mb-2">
                        Name *
                      </label>
                      <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        placeholder="Your name"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground block mb-2">
                        Email *
                      </label>
                      <input
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        placeholder="your@email.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground block mb-2">
                      Subject
                    </label>
                    <input
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="How can we help?"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground block mb-2">
                      Message *
                    </label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      required
                      rows={6}
                      placeholder="Tell us about your journey…"
                      className={cn(inputClass, "resize-none")}
                    />
                  </div>

                  {status === "error" && (
                    <p className="text-xs text-red-600">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className={cn(
                      "flex items-center gap-2 px-8 py-3.5 text-[11px] tracking-[0.2em] uppercase transition-all duration-300",
                      status === "loading"
                        ? "bg-foreground/20 text-foreground/40 cursor-not-allowed"
                        : "bg-foreground text-background hover:bg-foreground/85"
                    )}
                  >
                    {status === "loading" ? (
                      <span className="flex gap-1">
                        <span className="animate-pulse">·</span>
                        <span className="animate-pulse delay-75">·</span>
                        <span className="animate-pulse delay-150">·</span>
                      </span>
                    ) : (
                      <>Send Message <ArrowRight className="h-3 w-3" /></>
                    )}
                  </button>
                </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
