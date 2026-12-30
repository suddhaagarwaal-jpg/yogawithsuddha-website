import { BRAND_CONTACT } from "@/data/site-content";

// FREE LIVE YOGA DEMO — Sunday, 3 January 2027 (v2)
// No payment: button opens WhatsApp with a pre-filled message.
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

const DEMO_INCLUDES = [
  "45 minutes of gentle Yoga practice",
  "15 minutes of questions and answers",
  "Beginners welcome",
  "Chair-based participation is also possible",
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
        <span className="italic font-normal text-[#E2D4B7]">Sunday, 3 January 2027</span>
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#EDE8DD] sm:text-lg">
        Join Suddha live from your home — a gentle introduction to her personal
        1:1 online yoga coaching for women 35+.
      </p>
      <p className="mx-auto mt-5 max-w-3xl text-sm font-semibold leading-relaxed text-[#E2D4B7] sm:text-base">
        {"312 Hours of Yoga Training • 15 Years of Coaching & Training Experience • 4.9 Google Rating"}
      </p>
      <ul className="mx-auto mt-8 grid max-w-3xl gap-3 text-left sm:grid-cols-2">
        {DEMO_INCLUDES.map((item) => (
          <li
            key={item}
            className="rounded-2xl border border-[#B69B65]/70 bg-[#FFFEFA] px-5 py-4 text-base font-semibold text-[#263B32]"
          >
            {item}
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-3.5">
        {DEMO_TIMES.map((slot) => (
          <div
            key={slot.city}
            className="w-full rounded-3xl border border-[#B69B65]/70 bg-[#FFFEFA] px-6 py-5 text-[#263B32] sm:w-[calc(33.333%-0.6rem)]"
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
      <blockquote className="mx-auto mt-8 max-w-2xl text-lg italic leading-relaxed text-[#EDE8DD] sm:text-xl">
        {"“One hour on the mat refreshes us the whole day.”"}
        <footer className="mt-2 text-sm font-semibold not-italic text-[#E2D4B7]">
          — Manisha Mansinkha, online student
        </footer>
      </blockquote>
      <a
        href={WHATSAPP_REGISTER_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-block w-full rounded-full bg-[#25D366] px-8 py-4 text-lg font-extrabold text-[#123524] transition hover:brightness-105 sm:w-auto sm:min-w-[420px]"
      >
        REGISTER FREE ON WHATSAPP
      </a>
      <p className="mx-auto mt-4 max-w-xl text-sm text-[#D8D2C4]">
        No payment required. Simply message DEMO on WhatsApp to confirm your seat.
      </p>
    </section>
  );
}
