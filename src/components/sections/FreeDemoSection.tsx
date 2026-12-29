import { BRAND_CONTACT } from "@/data/site-content";

// FREE LIVE YOGA DEMO — 3 January 2027
// Ready to insert into HomePlatform.tsx right after the hero </section>
// (before <KineticPhilosophyTrack ... />). Not yet added — awaiting approval.
// No Razorpay / no payment: button opens WhatsApp with a pre-filled message.

const DEMO_MESSAGE =
  "Hello Suddha, I would like to register for your FREE Yoga Demo on 3 January.";

const WHATSAPP_REGISTER_HREF = `${BRAND_CONTACT.whatsappHref}?text=${encodeURIComponent(
  DEMO_MESSAGE,
)}`;

const DEMO_TIMES = [
  { flag: "🇮🇳", city: "India", time: "4:30 PM" },
  { flag: "🇬🇧", city: "London", time: "11:00 AM" },
  { flag: "🇦🇪", city: "Dubai", time: "3:00 PM" },
];

export function FreeDemoSection() {
  return (
    <section className="bg-[#263B32] px-4 py-14 text-center text-[#F8F6F0] sm:px-6 sm:py-20 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B69B65]">
        Free Live Online Class • No Payment Required
      </p>
      <h2 className="font-display mx-auto mt-4 max-w-3xl text-3xl font-semibold leading-tight sm:text-5xl">
        FREE LIVE YOGA DEMO
        <br />
        <span className="italic font-normal text-[#E2D4B7]">3 January 2027</span>
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#EDE8DD] sm:text-lg">
        Join Suddha live from your home — a gentle introduction to her personal
        1:1 online yoga coaching for women 35+. One hour: 45 minutes of
        practice, 15 minutes of questions.
      </p>

      <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-3.5">
        {DEMO_TIMES.map((slot) => (
          <div
            key={slot.city}
            className="w-full rounded-3xl border border-[#B69B65]/70 bg-[#FFFEFA] px-6 py-5 text-[#263B32] sm:w-auto sm:min-w-52 sm:flex-1"
          >
            <div className="text-2xl" aria-hidden="true">
              {slot.flag}
            </div>
            <div className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-[#5B6D56]">
              {slot.city}
            </div>
            <div className="font-display mt-1 text-3xl font-semibold">
              {slot.time}
            </div>
          </div>
        ))}
      </div>

      <a
        href={WHATSAPP_REGISTER_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-block w-full rounded-full bg-[#25D366] px-8 py-4 text-lg font-extrabold text-white shadow-[0_14px_34px_-10px_rgba(0,0,0,0.45)] transition-colors hover:bg-[#1EBE5B] sm:w-auto sm:px-10"
      >
        REGISTER FREE ON WHATSAPP
      </a>
      <p className="mt-4 text-sm text-[#E2D4B7]">
        Tap the button — WhatsApp opens with your message ready. Just press
        send.
      </p>
    </section>
  );
}
