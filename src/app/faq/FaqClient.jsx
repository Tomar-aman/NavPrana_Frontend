"use client";

import { useState, useEffect } from "react";
import { ChevronDown, Leaf, Search, MessageCircle } from "lucide-react";
import Link from "next/link";
import PageHero from "../../../components/premium/PageHero";
import CtaBand from "../../../components/premium/CtaBand";
import { getFaqs } from "@/services/faq/get-faqs";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { showLoader, hideLoader } from "@/redux/features/uiSlice";

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-[#b8913a]/20 last:border-b-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group w-full flex items-start justify-between gap-4 text-left py-5 cursor-pointer"
      >
        <span className={`text-[15px] md:text-base font-semibold leading-snug pt-1.5 transition-colors ${isOpen ? "text-[#1b3324]" : "text-[#1b261b] group-hover:text-[#1b3324]"}`}>
          {question}
        </span>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ring-1 transition-all duration-300 ${isOpen ? "bg-[#12201a] text-[#f0d790] ring-[#12201a]" : "text-[#8a6820] ring-[#b8913a]/45 group-hover:ring-[#b8913a]"}`}>
          <ChevronDown
            size={15}
            className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          />
        </div>
      </button>
      <div
        className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
      >
        <div className="overflow-hidden">
          <p className="text-[15px] text-[#526050] leading-relaxed pb-6 sm:pr-12">
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
};

const Page = ({ initialFaqs = [] }) => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const [faqData, setFaqData] = useState(initialFaqs);
  const [loading, setLoading] = useState(initialFaqs.length === 0);

  useEffect(() => {
    // Server already provided FAQ data for first paint + SEO/AEO crawlers.
    // Only fetch client-side if the server fetch didn't return anything.
    if (initialFaqs.length > 0) return;

    const fetchFaqs = async () => {
      try {
        dispatch(showLoader());
        const data = await getFaqs();
        setFaqData(data);
      } catch (err) {
        toast.error("Failed to load FAQs");
      } finally {
        setLoading(false);
        dispatch(hideLoader());
      }
    };
    fetchFaqs();
  }, []);

  const filteredData = faqData
    .map((cat) => ({
      ...cat,
      faqs: (cat.faqs || []).filter(
        (faq) =>
          faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter((cat) => cat.faqs.length > 0);

  if (loading) {
    return null;
  }

  return (
    <>
      <div className="np-page">
        <main>
          {/* Hero */}
          <PageHero
            tone="dark"
            eyebrow="Help Center"
            title={
              <>
                Frequently Asked{" "}
                <em>Questions</em>
              </>
            }
            lead="Everything you need to know about NavPrana — our bilona ghee, health benefits, ordering, and more."
          >
            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search
                size={16}
                className="absolute z-10 left-5 top-1/2 -translate-y-1/2 text-[#8a7a55] pointer-events-none"
              />
              <input
                type="text"
                placeholder="Search for a question..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="np-input pl-12 pr-5 py-3.5 rounded-full shadow-[0_18px_40px_-20px_rgba(0,0,0,0.6)]"
              />
            </div>
          </PageHero>

          <section className="np-surface py-16 md:py-24 px-4 sm:px-6">
            <div className="container mx-auto max-w-5xl">
              <div className="max-w-3xl mx-auto">
                {/* FAQ Categories */}
                <div className="space-y-12 md:space-y-14">
                  {filteredData.map((category) => (
                    <div key={category.id || category.slug}>
                      <div className="flex items-center gap-3 mb-5">
                        <div className="np-medallion w-10 h-10">
                          <Leaf size={16} strokeWidth={1.7} />
                        </div>
                        <h2 className="np-display text-xl md:text-2xl">{category.name}</h2>
                        <span className="np-chip ml-auto">
                          {category.faqs.length}
                        </span>
                      </div>
                      <div className="np-card px-5 sm:px-7 md:px-8">
                        {category.faqs.map((item) => (
                          <FAQItem
                            key={item.id}
                            question={item.question}
                            answer={item.answer}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {searchQuery && filteredData.length === 0 && (
                  <div className="text-center py-12">
                    <div className="np-medallion w-14 h-14 mx-auto mb-5">
                      <Search size={22} strokeWidth={1.6} />
                    </div>
                    <p className="text-base font-semibold text-[#1b261b]">
                      No questions match &quot;{searchQuery}&quot;
                    </p>
                    <p className="text-sm text-[#8a7a55] mt-1.5">
                      Try a different search term
                    </p>
                  </div>
                )}

                {!searchQuery && faqData.length === 0 && !loading && (
                  <div className="text-center py-12">
                    <p className="text-[15px] text-[#526050]">
                      No FAQs available at the moment.
                    </p>
                  </div>
                )}
              </div>

              {/* Contact CTA */}
              <CtaBand
                as="h3"
                eyebrow="We're here to help"
                title={
                  <>
                    Still have <em>questions?</em>
                  </>
                }
                lead={
                  <>
                    Can&apos;t find what you&apos;re looking for? Our team is happy to
                    help with any questions about our products.
                  </>
                }
                className="mt-16 md:mt-20"
              >
                <Link href="/contact" className="np-btn-gold">
                  <MessageCircle size={15} />
                  Contact Us
                </Link>
              </CtaBand>
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default Page;
