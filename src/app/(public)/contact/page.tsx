"use client";

import { Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest("/contact", {
        method: "POST",
        body: JSON.stringify({ name, email, subject, message }),
      });
      toast.success("Message sent! Our concierge team will respond shortly.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send message");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#faf8f3]/50 min-h-screen py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
            Get In Touch
          </p>
          <h1 className="mt-2 font-display text-4xl text-[#102b24]">
            Contact CaterPro Concierge
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#777d77]">
            Have a question about booking a package, partnering as a caterer, or managing
            an existing event? Send us a message.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-[#eae8e1] bg-[#173d32] p-8 text-white">
              <h2 className="font-display text-2xl">Direct Contact</h2>
              <p className="mt-2 text-sm text-white/75">
                Our team is available Sunday through Thursday, 9:00 AM – 7:00 PM BST.
              </p>
              <div className="mt-8 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#c6a46c] shrink-0" />
                  <div>
                    <p className="font-medium">Office</p>
                    <p className="text-white/70">Gulshan Avenue, Dhaka 1212, Bangladesh</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[#c6a46c] shrink-0" />
                  <div>
                    <p className="font-medium">Phone</p>
                    <p className="text-white/70">+880 1700-000000</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-[#c6a46c] shrink-0" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-white/70">concierge@caterpro.com</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#eae8e1] bg-white p-7 sm:p-8 space-y-5 shadow-xs"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="How can we help?"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your event or inquiry..."
                />
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                <Send className="h-4 w-4" />
                {submitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
