"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function PourquoiNousChoisir() {
  const [companyName, setCompanyName] = useState("FreshWave");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.companyName) {
          setCompanyName(data.companyName);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-blue-50/20 to-white">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 md:py-4 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center space-x-2 md:space-x-3 flex-shrink-0"
          >
            <Image
              src="/logos/freshwave-high-resolution-logo-transparent.png"
              alt={companyName}
              width={50}
              height={50}
              className="object-contain w-8 h-8 md:w-12 md:h-12"
            />
            <span className="text-base md:text-xl font-bold text-[#0a1653]">
              {companyName}
            </span>
          </Link>
          <Link
            href="/commande"
            className="px-3 py-1.5 md:px-6 md:py-2 bg-[#4e75ff] text-white text-sm md:text-base font-semibold rounded-lg hover:bg-[#3d5fe6] transition-colors whitespace-nowrap flex-shrink-0"
          >
            <span className="hidden sm:inline">Book now</span>
            <span className="sm:hidden">Book</span>
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Hero Section */}
        <div className="text-center mb-20 space-y-6">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-[#0a1653] leading-tight">
            Why choose
            <span className="block text-[#4e75ff] mt-2">{companyName}?</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 max-w-3xl mx-auto font-light leading-relaxed">
            The professional solution that transforms how you care for your
            clothes
          </p>
        </div>

        {/* Section 1: Qualité Professionnelle */}
        <section className="mb-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <div className="inline-block px-4 py-2 bg-[#4e75ff]/10 text-[#4e75ff] font-semibold rounded-full text-sm">
                Guaranteed Excellence
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-[#0a1653] leading-tight">
                Impeccable quality, perfect results
              </h2>
              <p className="text-lg text-gray-700 leading-relaxed">
                At {companyName}, each piece is treated with the utmost care. We
                use exclusively premium products and professional techniques to
                guarantee impeccable results.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Hypoallergenic and environmentally friendly products
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Washing techniques adapted to each type of fabric
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Rigorous quality control at every step
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Professional ironing for impeccable finishing
                  </span>
                </li>
              </ul>
            </div>
            <div className="order-1 md:order-2">
              <div className="relative aspect-square rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-[#4e75ff]/20 to-[#0a1653]/10">
                <Image
                  src="/images/imageillustration1.jpg"
                  alt="Professional quality"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Gain de Temps */}
        <section className="mb-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="relative aspect-square rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-[#4e75ff]/20 to-[#0a1653]/10">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-8xl">⏰</div>
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="inline-block px-4 py-2 bg-[#4e75ff]/10 text-[#4e75ff] font-semibold rounded-full text-sm">
                Save your time
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-[#0a1653] leading-tight">
                Free yourself from household chores
              </h2>
              <p className="text-lg text-gray-700 leading-relaxed">
                Your time is precious. Why waste it on repetitive tasks?{" "}
                {companyName} takes care of everything, from pickup to delivery,
                according to your availability.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Pickup and delivery directly to your home
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Flexible time slots adapted to your schedule
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Booking in just a few clicks, no hassle
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    More time for what really matters to you
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 3: Fiabilité et Professionnalisme */}
        <section className="mb-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <div className="inline-block px-4 py-2 bg-[#4e75ff]/10 text-[#4e75ff] font-semibold rounded-full text-sm">
                Total Trust
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-[#0a1653] leading-tight">
                A reliable and professional service
              </h2>
              <p className="text-lg text-gray-700 leading-relaxed">
                {companyName} is above all a dedicated and professional team,
                committed to respecting your deadlines and taking care of your
                belongings as if they were our own.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Commitment to processing deadlines respected
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Trained and experienced team
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Secure and flexible payment
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#4e75ff] text-xl mt-1">✓</span>
                  <span className="text-gray-700">
                    Satisfaction guaranteed or money back
                  </span>
                </li>
              </ul>
            </div>
            <div className="order-1 md:order-2">
              <div className="relative aspect-square rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-[#4e75ff]/20 to-[#0a1653]/10">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-8xl">🛡️</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Processus Simple */}
        <section className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-[#0a1653] mb-4">
              A simple process in 4 steps
            </h2>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              Booking, pickup, processing, delivery. That's all you need.
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center space-y-4 p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
              <div className="text-5xl mb-4">1️⃣</div>
              <h3 className="text-xl font-bold text-[#0a1653]">Book</h3>
              <p className="text-gray-600">
                Choose your time slot in just a few clicks
              </p>
            </div>
            <div className="text-center space-y-4 p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
              <div className="text-5xl mb-4">2️⃣</div>
              <h3 className="text-xl font-bold text-[#0a1653]">Pickup</h3>
              <p className="text-gray-600">We collect your clothes at home</p>
            </div>
            <div className="text-center space-y-4 p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
              <div className="text-5xl mb-4">3️⃣</div>
              <h3 className="text-xl font-bold text-[#0a1653]">Process</h3>
              <p className="text-gray-600">Professional washing and ironing</p>
            </div>
            <div className="text-center space-y-4 p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
              <div className="text-5xl mb-4">4️⃣</div>
              <h3 className="text-xl font-bold text-[#0a1653]">Deliver</h3>
              <p className="text-gray-600">
                Return home according to your availability
              </p>
            </div>
          </div>
        </section>

        {/* Section 5: Témoignages / Stats */}
        <section className="mb-24 bg-gradient-to-br from-[#4e75ff]/10 to-[#0a1653]/5 rounded-3xl p-12">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-5xl font-extrabold text-[#4e75ff] mb-2">
                100%
              </div>
              <div className="text-gray-700 font-medium">
                Satisfaction client
              </div>
            </div>
            <div>
              <div className="text-5xl font-extrabold text-[#4e75ff] mb-2">
                24h
              </div>
              <div className="text-gray-700 font-medium">Délai maximum</div>
            </div>
            <div>
              <div className="text-5xl font-extrabold text-[#4e75ff] mb-2">
                1000+
              </div>
              <div className="text-gray-700 font-medium">
                Clients satisfaits
              </div>
            </div>
          </div>
        </section>

        {/* Section Contact */}
        <section className="mb-16 bg-white rounded-3xl p-12 shadow-xl border border-gray-100">
          <div className="text-center space-y-8">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-[#0a1653] mb-4">
                Have a question? Contact us
              </h2>
              <p className="text-lg text-gray-700 max-w-2xl mx-auto">
                Our team is at your disposal to answer all your questions and
                assist you with your booking.
              </p>
            </div>
            <div className="flex flex-col items-center justify-center gap-4">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href="mailto:freshwaveru@gmail.com"
                  className="inline-flex items-center space-x-3 px-8 py-4 bg-[#4e75ff] text-white font-semibold rounded-lg hover:bg-[#3d5fe6] transition-colors shadow-lg hover:shadow-xl"
                >
                  <span>📧</span>
                  <span>freshwaveru@gmail.com</span>
                </a>
                <a
                  href="tel:+19205868497"
                  className="inline-flex items-center space-x-3 px-8 py-4 bg-[#4e75ff] text-white font-semibold rounded-lg hover:bg-[#3d5fe6] transition-colors shadow-lg hover:shadow-xl"
                >
                  <span>📱</span>
                  <span>+1 920 586 84 97</span>
                </a>
              </div>
              <p className="text-gray-600 font-medium">
                Support available 7 days a week
              </p>
            </div>
            <div className="pt-8 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Response within 24h • Support in English and Russian
              </p>
            </div>
          </div>
        </section>

        {/* CTA Final */}
        <section className="text-center space-y-8 pb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-[#0a1653]">
            Ready to simplify your daily life?
          </h2>
          <p className="text-xl text-gray-700 max-w-2xl mx-auto">
            Join thousands of satisfied customers who trust us to take care of
            their clothes.
          </p>
          <Link href="/commande" className="inline-block group relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-[#4e75ff] to-[#3d5fe6] rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
            <button className="relative px-12 py-5 bg-[#4e75ff] text-white text-xl font-bold rounded-2xl hover:bg-[#3d5fe6] transition-all duration-300 shadow-2xl hover:shadow-[#4e75ff]/50 transform hover:scale-105">
              Book a slot now
            </button>
          </Link>
          <Link
            href="/"
            className="block mt-6 text-[#4e75ff] hover:text-[#3d5fe6] font-medium transition-colors"
          >
            ← Back to home
          </Link>
        </section>
      </div>
    </main>
  );
}
