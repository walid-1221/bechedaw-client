"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import MotionReveal from "@/components/MotionReveal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20";
const labelClass = "block text-sm font-medium text-stone-700 mb-1.5";

const INFO = [
  { Icon: MapPin, label: "Address", value: "123 Market Street, Dhaka, Bangladesh" },
  { Icon: Mail, label: "Email", value: "hello@bechedaw.com" },
  { Icon: Phone, label: "Phone", value: "+880 1234-567890" },
  { Icon: Clock, label: "Support hours", value: "Saturday–Thursday, 9 AM – 8 PM" },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function onSubmit(event) {
    event.preventDefault();
    setError("");
    if (form.name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!form.email.includes("@") || !form.email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.message.trim().length < 10) {
      setError("Please write a message of at least 10 characters.");
      return;
    }
    setSent(true);
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <MotionReveal>
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
            Get in touch
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">Contact Us</h1>
          <p className="mt-3 text-stone-600">
            Questions about a listing, your account, or selling on Bechedaw.com?
            Send us a message and we&apos;ll reply within one working day.
          </p>
        </div>
      </MotionReveal>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_1.4fr]">
        <MotionReveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {INFO.map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <item.Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-semibold">{item.label}</h2>
                  <p className="text-sm text-stone-500">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </MotionReveal>

        <MotionReveal delay={0.1}>
          <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            {sent ? (
              <div className="flex flex-col items-center gap-3 py-10 text-center">
                <CheckCircle2 className="h-12 w-12 text-brand-600" />
                <h2 className="text-xl font-bold">Message received</h2>
                <p className="max-w-sm text-sm text-stone-500">
                  Thanks, {form.name.trim().split(" ")[0]}. Our team will reply to{" "}
                  {form.email.trim()} within one working day.
                </p>
                <Button variant="ghost" size="raw"
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: "", email: "", subject: "", message: "" });
                  }}
                  className="mt-2 rounded-full border border-stone-300 px-5 py-2 text-sm font-semibold transition hover:border-brand-600 hover:text-brand-800"
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
                <h2 className="text-lg font-bold">Send a message</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="contact-name" className={labelClass}>Name</Label>
                    <Input
                      id="contact-name"
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-email" className={labelClass}>Email</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(event) => setForm({ ...form, email: event.target.value })}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="contact-subject" className={labelClass}>
                    Subject <span className="font-normal text-stone-400">(optional)</span>
                  </Label>
                  <Input
                    id="contact-subject"
                    value={form.subject}
                    onChange={(event) => setForm({ ...form, subject: event.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <Label htmlFor="contact-message" className={labelClass}>Message</Label>
                  <Textarea
                    id="contact-message"
                    value={form.message}
                    onChange={(event) => setForm({ ...form, message: event.target.value })}
                    rows={5}
                    className={inputClass}
                    required
                  />
                </div>
                {error ? <p className="text-sm text-red-600">{error}</p> : null}
                <Button variant="ghost" size="raw"
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 sm:self-start"
                >
                  <Send className="h-4 w-4" /> Send message
                </Button>
              </form>
            )}
          </div>
        </MotionReveal>
      </div>
    </main>
  );
}
