"use client";

import { FormEvent, useState } from "react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email, and message");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      toast.success("Message received! Our concierge team will respond within 24 hours.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }, 500);
  };

  return (
    <div className="bg-[#FAF8F5] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800 border border-amber-200">
            Contact Us
          </span>
          <h1 className="mt-3 font-display text-4xl font-bold text-stone-900">
            Let’s Plan Your Next Event Together
          </h1>
          <p className="mt-3 text-base text-stone-600">
            Questions about group bookings, Catering Partner onboarding, or
            payment verification? Reach out to the CaterPro team.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            {[
              {
                title: "Headquarters",
                detail: "Level 6, Gulshan Avenue, Dhaka 1212, Bangladesh",
                icon: MapPin,
              },
              {
                title: "Concierge Phone",
                detail: "+880 1700-450900",
                icon: Phone,
              },
              {
                title: "Email Support",
                detail: "concierge@caterpro.com",
                icon: Mail,
              },
              {
                title: "Support Hours",
                detail: "Saturday – Thursday, 9:00 AM – 8:00 PM BST",
                icon: Clock,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-stone-900">{card.title}</h2>
                    <p className="mt-1 text-sm text-stone-600">{card.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs space-y-5"
          >
            <h2 className="font-display text-2xl font-bold text-stone-900">
              Send a Direct Inquiry
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Full Name *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ayesha Siddiqua"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Email Address *
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ayesha@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Subject
              </label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Wedding catering inquiry / Partner application"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Message *
              </label>
              <Textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your event date, guest count, or partnership inquiry..."
                required
              />
            </div>

            <Button type="submit" variant="primary" size="lg" isLoading={submitting}>
              <Send className="h-4 w-4" />
              Send Message
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
