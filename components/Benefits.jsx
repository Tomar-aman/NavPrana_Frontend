import { Heart, Zap, Shield, Sparkles, Droplets, Sun } from "lucide-react";
import organicFarmImage from "@/assets/image_nutrition.png";
import Image from "next/image";

const Benefits = () => {
  const benefits = [
    {
      icon: Heart,
      title: "Fat-Soluble Vitamins",
      description:
        "Ghee naturally carries vitamins A, D, E and K — the fat-soluble ones your body absorbs better when they come with fat.",
      color: "bg-red-50",
      iconColor: "text-red-500",
    },
    {
      icon: Zap,
      title: "Slow-Burning Fat",
      description:
        "Ghee is almost entirely fat, which digests slower than carbohydrate — which is why a spoon in dal keeps a meal satisfying for longer.",
      color: "bg-amber-50",
      iconColor: "text-amber-500",
    },
    {
      icon: Shield,
      title: "Butyric Acid",
      description:
        "Ghee is one of the richest natural food sources of butyric acid, a short-chain fatty acid long valued in Indian kitchens and Ayurveda.",
      color: "bg-blue-50",
      iconColor: "text-blue-500",
    },
    {
      icon: Sparkles,
      title: "One Ingredient",
      description:
        "No palm oil, no vanaspati, no colour, no preservative, no synthetic flavour. Just A2 milk — cow or buffalo — and nothing else.",
      color: "bg-purple-50",
      iconColor: "text-purple-500",
    },
    {
      icon: Droplets,
      title: "Hand-Churned Bilona",
      description:
        "Cultured into curd overnight, churned by hand, then slow-simmered. Roughly 30 litres of milk go into a single litre of ghee.",
      color: "bg-cyan-50",
      iconColor: "text-cyan-500",
    },
    {
      icon: Sun,
      title: "Grass-Fed, Open Grazing",
      description:
        "From indigenous cows and native breed buffaloes on open grazing along the Chambal, not stall-fed on concentrate.",
      color: "bg-orange-50",
      iconColor: "text-orange-500",
    },
  ];

  return (
    <section
      id="benefits"
      className="np-surface np-grain py-16 md:py-24 px-4 sm:px-6 lg:px-10 overflow-x-clip"
    >
      <div className="container mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start mb-16 md:mb-24">
          {/* Image — tall, framed, sticky on large screens */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 pr-4 pb-4">
            <div className="np-frame rounded-[2rem]">
              <div className="relative overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgba(18,32,26,0.7)]">
                <Image
                  src={organicFarmImage}
                  alt="Open grazing along the Chambal valley, where NavPrana sources A2 cow and buffalo milk for bilona ghee"
                  className="w-full h-[380px] md:h-[580px] object-cover hover:scale-105 transition-transform duration-[1600ms] ease-out"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0e1a13]/95 via-[#0e1a13]/55 to-transparent p-7 md:p-9 pt-28">
                  <div className="np-eyebrow np-eyebrow--left !text-[#e2c47a] !mb-2.5">Chambal valley</div>
                  <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-[#f7f0de] leading-tight mb-2">
                    From the Chambal valley to your kitchen
                  </h3>
                  <p className="text-sm text-[#efe6d0]/85 leading-relaxed">
                    Small batches, open grazing, and a process that has not changed
                    in generations.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Copy + benefits */}
          <div className="lg:col-span-7">
            <div className="np-reveal mb-10 md:mb-12">
              <div className="np-eyebrow np-eyebrow--left">Health Benefits</div>
              <h2 className="np-display text-3xl sm:text-4xl md:text-5xl mb-4 md:mb-5">
                What&apos;s actually <span className="text-gradient">in the jar</span>
              </h2>
              <p className="np-lead max-w-xl">
                Ghee is a food, not a supplement. Here is what A2 bilona ghee — cow
                or buffalo — is made of, and how ours is made.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-x-10">
              {benefits.map((benefit, index) => (
                <div
                  key={index}
                  className="np-reveal group py-6 border-t border-[#b8913a]/25"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="np-medallion w-12 h-12 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
                      <benefit.icon className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    <span className="np-numeral text-2xl tabular-nums opacity-75">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="np-display text-lg md:text-xl mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-[14px] text-[#526050] leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quote */}
        <div className="np-reveal relative max-w-4xl mx-auto text-center">
          <div className="np-card relative px-7 py-10 sm:px-14 sm:py-14 overflow-hidden">
            <span
              aria-hidden="true"
              className="absolute -top-4 left-6 md:left-10 font-bold text-[8rem] leading-none text-[#b8913a]/12 select-none"
            >
              &ldquo;
            </span>
            <div className="np-ornament mb-5" aria-hidden="true">✦</div>
            <h3 className="np-display text-2xl sm:text-3xl md:text-4xl mb-4">
              How much is <em>enough?</em>
            </h3>
            <p className="text-base sm:text-lg md:text-xl font-medium text-[#3d4a3b] leading-relaxed mb-5 max-w-2xl mx-auto">
              Two to three teaspoons a day across meals is roughly what
              traditional Indian cooking already uses. Ghee is calorie dense, so
              it is not something to add on top of an existing diet without
              accounting for it.
            </p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#8a6820] font-semibold">
              Not medical advice — ask a doctor or dietitian about your own diet.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Benefits;
