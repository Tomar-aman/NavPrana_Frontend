"use client";

import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import { useState, useEffect } from "react";
import { sendContactQuery } from "@/services/contact/send-query";

import { getContactInfo } from "@/services/contact/get-contact-info";
import { useDispatch } from "react-redux";
import { showLoader, hideLoader } from "@/redux/features/uiSlice";
import { toast } from "sonner";
import { trackContact, trackLead } from "@/lib/meta-pixel";
import contactUsImage from "@/assets/contact_us.png";
import Image from "next/image";
import PageHero from "../../../components/premium/PageHero";

const Page = () => {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitStatus, setSubmitStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const [contactInfo, setContactInfo] = useState({
    phone_numbers: [],
    emails: [],
    addresses: [],
  });

  useEffect(() => {

    const fetchContactInfo = async () => {
      try {
        const data = await getContactInfo();
        setContactInfo(data);
      } catch (err) {
        toast.error("Failed to load contact information");
      }
    };


    fetchContactInfo();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
    if (submitStatus) setSubmitStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    dispatch(showLoader());

    try {
      const payload = {
        first_name: form.firstName,
        last_name: form.lastName,
        email: form.email,
        phone_number: form.phone,
        message: form.message,
        subject: form.subject,
      };

      const result = await sendContactQuery(payload);

      if (result.status === 201) {
        toast.success(
          "Thank you! Your message has been sent successfully. We'll get back to you within 24 hours.",
        );
        // 📊 Meta Pixel — Contact + Lead
        trackContact();
        trackLead({ contentName: form.subject || "Contact Form" });
        setForm({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          subject: "",
          message: "",
        });
        setSubmitStatus(null);
      } else {
        toast.error("Failed to send message. Please try again.");
        setSubmitStatus({
          type: "error",
          message: "Failed to send message. Please try again.",
        });
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error(
        error.response?.data?.message ||
        "Failed to send message. Please try again.",
      );
      setSubmitStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          "Failed to send message. Please try again.",
      });
    } finally {
      setLoading(false);
      dispatch(hideLoader());
    }
  };

  const contactCards = [
    {
      icon: Phone,
      title: "Phone",
      content: contactInfo.phone_numbers.length > 0
        ? contactInfo.phone_numbers.map((p) => p.phone_number)
        : ["No phone numbers"],
      sub: "Call us during business hours",
    },
    {
      icon: Mail,
      title: "Email",
      content: contactInfo.emails.length > 0
        ? contactInfo.emails.map((e) => e.email)
        : ["No emails"],
      sub: "Send us your queries",
    },
    {
      icon: MapPin,
      title: "Address",
      content: contactInfo.addresses.length > 0
        ? contactInfo.addresses.map(
          (a) => `${a.address_line1}${a.address_line2 ? ", " + a.address_line2 : ""}, ${a.city}, ${a.state} ${a.postal_code}`
        )
        : ["No address"],
      sub: "Visit our office/facility",
    },
    {
      icon: Clock,
      title: "Hours",
      content: ["Mon - Sat: 9 AM - 6 PM", "Sunday: 10 AM - 4 PM"],
      sub: "We're here to help",
    },
  ];

  return (
    <div className="np-page">
      <main>
        {/* Header */}
        <PageHero
          tone="dark"
          eyebrow="Contact Us"
          title={
            <>
              Get in <em>Touch</em>
            </>
          }
          lead={
            <>
              We&apos;d love to hear from you! Whether you have questions about our
              products, or need support with your order, we&apos;re here to help.
            </>
          }
        />

        <section className="np-surface py-16 md:py-24 px-4 sm:px-6">
          <div className="container mx-auto max-w-6xl grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Contact Cards */}
            <div className="lg:col-span-5 np-card p-6 sm:p-8">
              <div className="np-eyebrow np-eyebrow--left">Reach us</div>
              <div className="divide-y divide-[#b8913a]/15">
                {contactCards.map((card, idx) => (
                  <div key={idx} className="flex gap-4 py-5 first:pt-2 last:pb-0">
                    <div className="np-medallion w-12 h-12">
                      <card.icon className="h-5 w-5" strokeWidth={1.6} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#8a6820] mb-1.5">
                        {card.title}
                      </h3>
                      <div className="space-y-0.5 mb-1.5">
                        {card.content.map((line, i) => (
                          <p
                            key={i}
                            className="text-[15px] font-medium text-[#1b261b] leading-snug [overflow-wrap:anywhere]"
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                      <p className="text-xs text-[#8a7a55]">{card.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-7 lg:row-span-2 np-card p-6 sm:p-8 md:p-10">
              <div className="np-eyebrow np-eyebrow--left">Write to us</div>
              <h3 className="np-display text-2xl md:text-3xl mb-2">
                Send us a <em>Message</em>
              </h3>
              <p className="text-sm md:text-[15px] text-[#526050] leading-relaxed mb-7">
                Fill out the form below and we&apos;ll get back to you within 24 hours.
              </p>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="firstName" className="np-label">
                      First Name
                    </label>
                    <input
                      id="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      placeholder="First name"
                      className="np-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="np-label">
                      Last Name
                    </label>
                    <input
                      id="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      placeholder="Last name"
                      className="np-input"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="email" className="np-label">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="your@email.com"
                    className="np-input"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="phone" className="np-label">
                      Phone
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Phone number"
                      className="np-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="subject" className="np-label">
                      Subject
                    </label>
                    <input
                      id="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="What's this about?"
                      className="np-input"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="message" className="np-label">
                    Message
                  </label>
                  <textarea
                    id="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us how we can help you..."
                    className="np-input min-h-[140px] resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="np-btn-primary np-btn-block cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send size={15} />
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>

            {/* Image */}
            <div className="lg:col-span-5 np-frame rounded-[2rem] mr-3 mb-3 md:mr-4 md:mb-4">
              <div className="relative rounded-[2rem] overflow-hidden bg-[#fbfaf6] ring-1 ring-[#b8913a]/20 shadow-[0_40px_80px_-40px_rgba(60,45,20,0.6)] flex justify-center">
                <Image
                  src={contactUsImage}
                  alt="Contact Us Illustration"
                  width={380}
                  height={400}
                  className="w-full h-auto max-w-full object-contain"
                  priority
                />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Page;
