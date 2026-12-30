import { Mail, MapPin, Phone, Shield } from 'lucide-react';

interface FooterProps {
  onNavigate: (hash: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({ onNavigate, onOpenAdmin }: FooterProps) {
  return (
    <footer id="contact" className="scroll-mt-20 bg-[#211528] text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-12 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Brand column */}
        <div className="col-span-2 lg:col-span-4">
          <div className="inline-block overflow-hidden rounded-2xl bg-white p-2 shadow-sm">
            <img
              src="/images/pawora-footer-logo.jpg"
              alt="Pawora - Pawsome Things, Happier Pets"
              className="h-16 w-auto object-contain"
            />
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#C9BDD8]">
            Curated food, gentle grooming care, and playful everyday essentials for cats and dogs.
          </p>
        </div>

        {/* Cats column */}
        <div className="col-span-1 lg:col-span-2">
          <h3 className="font-display text-base font-bold text-[#F6C453]">Cats</h3>
          <ul className="mt-3 space-y-2 text-sm text-[#D9CFE6]">
            <li>
              <button type="button" onClick={() => onNavigate('#/cats')} className="hover:text-white transition">
                All Cat Items
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('#/cats/food')} className="hover:text-white transition">
                Cat Food
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('#/cats/care')} className="hover:text-white transition">
                Cat Care
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('#/cats/accessories')} className="hover:text-white transition">
                Accessories
              </button>
            </li>
          </ul>
        </div>

        {/* Dogs column */}
        <div className="col-span-1 lg:col-span-2">
          <h3 className="font-display text-base font-bold text-[#F6C453]">Dogs</h3>
          <ul className="mt-3 space-y-2 text-sm text-[#D9CFE6]">
            <li>
              <button type="button" onClick={() => onNavigate('#/dogs')} className="hover:text-white transition">
                All Dog Items
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('#/dogs/food')} className="hover:text-white transition">
                Dog Food
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('#/dogs/care')} className="hover:text-white transition">
                Dog Care
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('#/dogs/accessories')} className="hover:text-white transition">
                Accessories
              </button>
            </li>
          </ul>
        </div>

        {/* Contact & Admin column */}
        <div className="col-span-2 lg:col-span-4">
          <h3 className="font-display text-base font-bold text-[#F6C453]">Explore &amp; Support</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { label: 'Shop All', hash: '#/shop' },
              { label: 'Care Guides', hash: '#/care-guide' },
              { label: 'About Us', hash: '#/about' },
              { label: 'Contact & FAQ', hash: '#/contact' },
            ].map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => onNavigate(link.hash)}
                className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#EDE5F8] transition hover:bg-[#E86F8F] hover:text-white"
              >
                {link.label}
              </button>
            ))}
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-[#D9CFE6]">
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#F6A6B5]" />
              <span>hello@paworapets.com</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#F6A6B5]" />
              <span className="tabular-nums">+92 300 000 0000</span>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-[#F6A6B5]" />
              <span>Nationwide doorstep delivery</span>
            </li>
          </ul>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/15"
          >
            <Shield className="h-3.5 w-3.5 text-[#F6A6B5]" />
            Admin Portal
          </button>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-[#A99AB9] sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p>© {new Date().getFullYear()} Pawora. Pawsome Things, Happier Pets.</p>
          <p>Cash on Delivery · Secure 48h Delivery · <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer" className="underline">Rates By Exchange Rate API</a></p>
        </div>
      </div>
    </footer>
  );
}
