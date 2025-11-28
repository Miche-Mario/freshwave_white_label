"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaWhatsapp, FaTelegram, FaInstagram } from "react-icons/fa";
import { getCompanyName } from "@/lib/format";

export default function Home() {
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
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-white via-blue-50/30 to-white">
      <div className="max-w-4xl w-full text-center space-y-16">
        {/* Logo */}
        <div className="flex justify-center animate-fade-in">
          <Image
            src="/logos/freshwave-high-resolution-logo-transparent.png"
            alt={companyName}
            width={180}
            height={180}
            className="object-contain"
            priority
          />
        </div>

        {/* Hero Section */}
        <div className="space-y-6 animate-fade-in-up">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-[#0a1653] leading-tight">
            Your clothes deserve
            <span className="block text-[#4e75ff] mt-2">the best care</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 max-w-2xl mx-auto font-light leading-relaxed">
            Don't waste your precious time anymore.
            <span className="font-medium text-[#0a1653]">
              {" "}
              We take care of everything.
            </span>
          </p>
        </div>
        {/* CTA Section */}
        <div className="space-y-6 animate-fade-in-up-delayed-2">
          <p className="text-lg text-gray-700 font-medium">
            Ready to simplify your daily life?
          </p>
          <div className="flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-6">
            <Link
              href="/commande"
              className="inline-block group relative w-full lg:w-auto"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-[#4e75ff] to-[#3d5fe6] rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
              <button className="relative w-full px-12 py-5 bg-[#4e75ff] text-white text-xl font-bold rounded-2xl hover:bg-[#3d5fe6] transition-all duration-300 shadow-2xl hover:shadow-[#4e75ff]/50 transform hover:scale-105">
                Book a slot
              </button>
            </Link>
            <Link
              href="/pourquoi-nous-choisir"
              className="inline-block w-full lg:w-auto px-12 py-5 bg-transparent border-2 border-[#4e75ff] text-[#4e75ff] text-xl font-bold rounded-2xl hover:bg-[#4e75ff] hover:text-white transition-all duration-300 transform hover:scale-105"
            >
              Why choose us?
            </Link>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Simple • Fast • No commitment
          </p>
        </div>
        {/* Value Propositions */}
        <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto animate-fade-in-up-delayed">
          <div className="space-y-4 p-6 rounded-2xl bg-white/60 backdrop-blur-sm border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="text-4xl mb-3">✨</div>
            <h3 className="text-lg font-bold text-[#0a1653]">
              Impeccable quality
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Professional treatment of each piece with premium products
            </p>
          </div>
          <div className="space-y-4 p-6 rounded-2xl bg-white/60 backdrop-blur-sm border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="text-4xl mb-3">⚡</div>
            <h3 className="text-lg font-bold text-[#0a1653]">
              Guaranteed speed
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Pickup and home delivery according to your availability
            </p>
          </div>
          <div className="space-y-4 p-6 rounded-2xl bg-white/60 backdrop-blur-sm border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="text-4xl mb-3">🛡️</div>
            <h3 className="text-lg font-bold text-[#0a1653]">Time saving</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Free up your schedule and focus on what matters
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full mt-20 py-12 border-t border-gray-200 bg-white/60 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <Image
                src="/logos/freshwave-high-resolution-logo-transparent.png"
                alt={companyName}
                width={40}
                height={40}
                className="object-contain"
              />
              <span className="text-lg font-bold text-[#0a1653]">
                {companyName}
              </span>
            </div>

            {/* Contacts */}
            <div className="flex flex-col items-center md:items-start gap-3">
              <div className="flex flex-col sm:flex-row items-center gap-4 text-sm">
                <a
                  href="mailto:freshwaveru@gmail.com"
                  className="inline-flex items-center space-x-2 text-[#0a1653] hover:text-[#4e75ff] transition-colors"
                >
                  <span>📧</span>
                  <span>freshwaveru@gmail.com</span>
                </a>
                <a
                  href="tel:+19205868497"
                  className="inline-flex items-center space-x-2 text-[#0a1653] hover:text-[#4e75ff] transition-colors"
                >
                  <span>📱</span>
                  <span>+1 920 586 84 97</span>
                </a>
              </div>
            </div>

            {/* Social Media */}
            <div className="flex items-center gap-4">
              <a
                href="https://wa.me/79205868497"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#4e75ff] hover:bg-[#3d5fe6] text-white transition-colors"
                aria-label="WhatsApp"
              >
                <FaWhatsapp className="text-xl" />
              </a>
              <a
                href="https://t.me/+79205868497"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#4e75ff] hover:bg-[#3d5fe6] text-white transition-colors"
                aria-label="Telegram"
              >
                <FaTelegram className="text-xl" />
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#4e75ff] hover:bg-[#3d5fe6] text-white transition-colors"
                aria-label="Instagram"
              >
                <FaInstagram className="text-xl" />
              </a>
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-8 pt-8 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} {companyName}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
