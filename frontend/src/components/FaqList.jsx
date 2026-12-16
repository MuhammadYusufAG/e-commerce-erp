import { FAQS } from '../utils/store-info.js';

export default function FaqList() {
  return (
    <div className="space-y-2">
      {FAQS.map((faq) => (
        <details key={faq.q} className="group rounded-2xl bg-white px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
            {faq.q}
            <span aria-hidden="true" className="text-lg text-[#6B6B6B] transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-2 text-sm text-[#6B6B6B]">{faq.a}</p>
        </details>
      ))}
    </div>
  );
}
