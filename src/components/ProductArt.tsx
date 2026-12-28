import type { ProductArtKey } from '../types/store';

export const ART_KEY_OPTIONS: Array<{ value: ProductArtKey; label: string }> = [
  { value: 'salmon-bag', label: 'Salmon Cat Food Bag' },
  { value: 'kitten-pouches', label: 'Kitten Pouches Pack' },
  { value: 'tuna-can', label: 'Tuna Wet Food Can' },
  { value: 'cat-treats', label: 'Crunchy Cat Treats' },
  { value: 'cat-litter', label: 'Cat Litter Bag' },
  { value: 'cat-shampoo', label: 'Cat Shampoo Bottle' },
  { value: 'hairball-gel', label: 'Hairball Control Tube' },
  { value: 'cat-brush', label: 'Grooming Brush' },
  { value: 'cat-bed', label: 'Cozy Donut Cat Bed' },
  { value: 'feather-wand', label: 'Feather Wand Toy' },
  { value: 'cat-collar', label: 'Pink Bell Collar' },
  { value: 'scratch-post', label: 'Sisal Scratching Post' },
  { value: 'dog-food-bag', label: 'Premium Dog Food Bag' },
  { value: 'dog-treats', label: 'Chicken Dog Treats' },
  { value: 'puppy-food', label: 'Puppy Starter Bag' },
  { value: 'beef-tray', label: 'Beef Wet Food Tray' },
  { value: 'dog-shampoo', label: 'Dog Shampoo Bottle' },
  { value: 'dental-chews', label: 'Dental Chew Sticks' },
  { value: 'flea-comb', label: 'Flea Comb & Brush' },
  { value: 'paw-balm', label: 'Soothing Paw Balm Tin' },
  { value: 'plush-bone', label: 'Pink Plush Bone Toy' },
  { value: 'feeding-bowl', label: 'Purple Ceramic Bowl' },
  { value: 'bandana', label: 'Paw Print Bandana' },
  { value: 'dog-leash', label: 'Adjustable Dog Leash' },
  { value: 'default-paw', label: 'Pawora Signature Paw' },
];

export function PawMark({
  className = 'w-5 h-5',
  fill = 'currentColor',
}: {
  className?: string;
  fill?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <ellipse cx="17" cy="24" rx="6.5" ry="8.5" transform="rotate(-18 17 24)" fill={fill} />
      <ellipse cx="29" cy="15" rx="6.2" ry="8.5" transform="rotate(-6 29 15)" fill={fill} />
      <ellipse cx="42" cy="17" rx="6.2" ry="8.5" transform="rotate(10 42 17)" fill={fill} />
      <ellipse cx="51" cy="28" rx="6" ry="8" transform="rotate(24 51 28)" fill={fill} />
      <path
        d="M17 44c0-8.5 7.5-15 16-15s16 6.5 16 15c0 7-6 11-11 11-2.5 0-3.8-1-5-1s-2.5 1-5 1c-5 0-11-4-11-11Z"
        fill={fill}
      />
    </svg>
  );
}

interface ProductArtProps {
  artKey: ProductArtKey;
  className?: string;
}

/** Studio-illustrated SVG product artwork replacing plain Unicode emojis. */
export function ProductArt({ artKey, className = 'w-full h-full' }: ProductArtProps) {
  return (
    <svg
      viewBox="0 0 220 180"
      className={className}
      fill="none"
      role="img"
      aria-label={artKey.replace(/-/g, ' ')}
    >
      {/* Shared soft contact shadow */}
      <ellipse cx="110" cy="154" rx="56" ry="11" fill="#4C2E6B" fillOpacity="0.11" />
      {renderArtwork(artKey)}
    </svg>
  );
}

function renderArtwork(key: ProductArtKey) {
  switch (key) {
    case 'salmon-bag':
    case 'dog-food-bag':
    case 'puppy-food': {
      const isDog = key === 'dog-food-bag';
      const isPuppy = key === 'puppy-food';
      const bagMain = isDog ? '#7856A6' : isPuppy ? '#9F80C7' : '#F296A9';
      const bagDark = isDog ? '#593A85' : isPuppy ? '#7856A6' : '#DC6E88';
      const accent = isDog ? '#F8B9C7' : isPuppy ? '#FFD166' : '#7856A6';
      return (
        <g>
          {/* Stand-up pouch */}
          <path d="M68 42h84l10 106a8 8 0 0 1-8 9H66a8 8 0 0 1-8-9L68 42Z" fill={bagMain} />
          <path d="M68 42h84l-3 14H71l-3-14Z" fill={bagDark} />
          <path d="M64 42l4-10h84l4 10H64Z" fill={bagDark} fillOpacity="0.88" />
          <rect x="66" y="42" width="14" height="115" fill="#FFFFFF" fillOpacity="0.14" rx="4" />
          {/* Label card */}
          <rect x="76" y="72" width="68" height="62" rx="14" fill="#FFFDFB" />
          <circle cx="110" cy="96" r="15" fill={accent} fillOpacity="0.22" />
          {isDog || isPuppy ? (
            <path d="M98 99c-3-4 0-9 4-6 3-3 13-3 16 0 4-3 7 2 4 6 2 3-1 7-5 5-3 2-11 2-14 0-4 2-7-2-5-5Z" fill={bagDark} />
          ) : (
            <path d="M96 96c6-7 16-7 22 0 4-4 8-5 8-5s-2 5 0 10c0 0-4-1-8-5-6 7-16 7-22 0Z" fill="#EC6F86" />
          )}
          <rect x="86" y="118" width="48" height="5" rx="2.5" fill={bagDark} fillOpacity="0.7" />
          <rect x="95" y="126" width="30" height="3.5" rx="1.75" fill={bagMain} fillOpacity="0.65" />
          {/* Falling kibble */}
          <circle cx="52" cy="147" r="4.5" fill="#A06B47" />
          <circle cx="168" cy="149" r="5" fill="#8C5B39" />
          <circle cx="177" cy="143" r="3.5" fill="#B57E56" />
        </g>
      );
    }

    case 'kitten-pouches':
    case 'beef-tray': {
      const isBeef = key === 'beef-tray';
      const primary = isBeef ? '#6B499B' : '#F49FB1';
      const secondary = isBeef ? '#D4806A' : '#8562B2';
      return (
        <g>
          {/* Back pouch */}
          <rect x="94" y="42" width="66" height="92" rx="12" transform="rotate(8 94 42)" fill={secondary} />
          {/* Front pouch */}
          <rect x="58" y="52" width="76" height="98" rx="14" fill={primary} />
          <path d="M58 66h76v-4a10 10 0 0 0-10-10H68a10 10 0 0 0-10 10v4Z" fill="#261F2E" fillOpacity="0.16" />
          <rect x="70" y="78" width="52" height="52" rx="12" fill="#FFFFFF" />
          <circle cx="96" cy="99" r="12" fill={primary} fillOpacity="0.28" />
          <path d="M88 100c0-5 4-9 8-9s8 4 8 9a8 8 0 1 1-16 0Z" fill={secondary} />
          <rect x="78" y="117" width="36" height="4.5" rx="2.25" fill="#5E3E8C" fillOpacity="0.65" />
          {/* Sparkle */}
          <path d="M168 48l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z" fill="#F6A6B5" />
        </g>
      );
    }

    case 'tuna-can':
      return (
        <g>
          <rect x="58" y="68" width="104" height="72" rx="12" fill="#7856A6" />
          <rect x="58" y="84" width="104" height="40" fill="#FFFDFB" />
          <ellipse cx="110" cy="68" rx="52" ry="15" fill="#DDD7E8" />
          <ellipse cx="110" cy="68" rx="43" ry="10.5" fill="#C4BBD3" />
          <circle cx="122" cy="66" r="6" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M82 104c8-9 22-9 30 0 5-5 11-6 11-6s-2 6 0 12c0 0-6-1-11-6-8 9-22 9-30 0Z" fill="#F28FA4" />
          <circle cx="91" cy="103" r="2" fill="#261F2E" />
          <rect x="132" y="96" width="18" height="4" rx="2" fill="#7856A6" />
          <rect x="132" y="104" width="12" height="3.5" rx="1.75" fill="#F28FA4" />
          <ellipse cx="110" cy="140" rx="52" ry="11" fill="#5A3D82" />
        </g>
      );

    case 'cat-treats':
    case 'dog-treats': {
      const isDog = key === 'dog-treats';
      const jarColor = isDog ? '#7856A6' : '#F49FB1';
      return (
        <g>
          {/* Treat jar */}
          <rect x="66" y="54" width="88" height="94" rx="24" fill="#FFFFFF" stroke={jarColor} strokeWidth="5" />
          <rect x="78" y="42" width="64" height="18" rx="7" fill={jarColor} />
          <rect x="86" y="36" width="48" height="9" rx="4.5" fill="#261F2E" fillOpacity="0.16" />
          {/* Treats inside */}
          <circle cx="90" cy="126" r="10" fill="#D2955A" />
          <circle cx="112" cy="128" r="11" fill="#BC7D42" />
          <circle cx="132" cy="123" r="9.5" fill="#D2955A" />
          <circle cx="98" cy="109" r="9" fill="#C4874C" />
          <circle cx="122" cy="108" r="9.5" fill="#DDA46A" />
          {/* Label sticker */}
          <rect x="78" y="76" width="64" height="28" rx="10" fill={isDog ? '#EEE7F7' : '#FCE4EA'} />
          <path d="M98 90c-2-3 1-6 4-4 2-2 10-2 12 0 3-2 6 1 4 4 2 2-1 6-4 4-2 2-10 2-12 0-3 2-6-2-4-4Z" fill={jarColor} />
        </g>
      );
    }

    case 'cat-litter':
      return (
        <g>
          <path d="M66 46h88l8 96a10 10 0 0 1-10 11H68a10 10 0 0 1-10-11l8-96Z" fill="#EEE7F7" stroke="#7856A6" strokeWidth="4" />
          <rect x="82" y="36" width="56" height="14" rx="7" fill="#7856A6" />
          <rect x="96" y="40" width="28" height="5" rx="2.5" fill="#FFF8FA" />
          <rect x="78" y="76" width="64" height="54" rx="12" fill="#FFFFFF" />
          <path d="M93 105c0-10 10-19 17-25 7 6 17 15 17 25a17 17 0 0 1-34 0Z" fill="#9BB8EA" />
          <path d="M104 108c0-4 4-8 6-10 2 2 6 6 6 10a6 6 0 0 1-12 0Z" fill="#FFFFFF" fillOpacity="0.6" />
          <path d="M150 64l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5 2.5-6Z" fill="#F6A6B5" />
        </g>
      );

    case 'cat-shampoo':
    case 'dog-shampoo': {
      const isDog = key === 'dog-shampoo';
      const bottle = isDog ? '#8361B2' : '#F6A6B5';
      const dark = isDog ? '#5E3E8C' : '#E07991';
      return (
        <g>
          {/* Pump neck */}
          <rect x="102" y="38" width="16" height="18" rx="4" fill="#EEE7F7" />
          <path d="M96 36h36a4 4 0 0 1 0 8h-10v4H96v-12Z" fill={dark} />
          {/* Bottle body */}
          <rect x="76" y="54" width="68" height="98" rx="26" fill={bottle} />
          <rect x="86" y="64" width="12" height="72" rx="6" fill="#FFFFFF" fillOpacity="0.22" />
          <rect x="86" y="80" width="48" height="46" rx="10" fill="#FFFFFF" />
          <circle cx="110" cy="99" r="9" fill={bottle} fillOpacity="0.3" />
          <path d="M110 90c4 5 7 9 7 12a7 7 0 0 1-14 0c0-3 3-7 7-12Z" fill={dark} />
          {/* Bubbles */}
          <circle cx="154" cy="54" r="9" fill="#DCEBFB" stroke="#9AC2EE" strokeWidth="2" />
          <circle cx="168" cy="40" r="5" fill="#FCE4EA" stroke="#F6A6B5" strokeWidth="1.5" />
          <circle cx="58" cy="70" r="6" fill="#EEE7F7" stroke="#A68BC8" strokeWidth="1.5" />
        </g>
      );
    }

    case 'hairball-gel':
      return (
        <g>
          <g transform="rotate(-18 110 96)">
            <rect x="64" y="72" width="90" height="46" rx="12" fill="#FFFDFB" stroke="#7856A6" strokeWidth="4" />
            <rect x="64" y="72" width="20" height="46" rx="6" fill="#F6A6B5" />
            <rect x="152" y="82" width="14" height="26" rx="4" fill="#7856A6" />
            <path d="M166 88h10a4 4 0 0 1 0 14h-10V88Z" fill="#5E3E8C" />
            <rect x="94" y="84" width="44" height="6" rx="3" fill="#7856A6" />
            <rect x="94" y="96" width="32" height="5" rx="2.5" fill="#F6A6B5" />
          </g>
          <circle cx="162" cy="128" r="7" fill="#7856A6" fillOpacity="0.16" />
          <path d="M159 128l2 2 4-4" stroke="#5E3E8C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'cat-brush':
    case 'flea-comb': {
      const isComb = key === 'flea-comb';
      const head = isComb ? '#7856A6' : '#F49FB1';
      return (
        <g transform="rotate(-24 110 96)">
          <rect x="44" y="88" width="68" height="18" rx="9" fill={head} />
          <circle cx="56" cy="97" r="4" fill="#FFFFFF" fillOpacity="0.7" />
          <rect x="104" y="66" width="54" height="62" rx="18" fill={head} />
          <rect x="114" y="76" width="34" height="42" rx="10" fill="#EEE7F7" />
          {[0, 1, 2, 3, 4].map((row) =>
            [0, 1, 2].map((col) => (
              <circle
                key={`${row}-${col}`}
                cx={121 + col * 10}
                cy={83 + row * 7}
                r="1.9"
                fill="#5E3E8C"
              />
            ))
          )}
        </g>
      );
    }

    case 'cat-bed':
      return (
        <g>
          <ellipse cx="110" cy="112" rx="68" ry="38" fill="#F6A6B5" />
          <ellipse cx="110" cy="104" rx="66" ry="34" fill="#FAD0DA" />
          <ellipse cx="110" cy="106" rx="44" ry="22" fill="#7856A6" />
          <ellipse cx="110" cy="110" rx="40" ry="17" fill="#9572C4" />
          {/* Cute cat ears poking up */}
          <path d="M90 92l6-16 10 12h-16Z" fill="#FFF8FA" stroke="#E8C6D2" strokeWidth="1.5" />
          <path d="M126 92l-6-16-10 12h16Z" fill="#FFF8FA" stroke="#E8C6D2" strokeWidth="1.5" />
          <circle cx="110" cy="103" r="17" fill="#FFF8FA" />
          <path d="M101 102q3 3 6 0M113 102q3 3 6 0" stroke="#5E3E8C" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="110" cy="107" r="2.2" fill="#F28FA4" />
        </g>
      );

    case 'feather-wand':
      return (
        <g>
          <line x1="48" y1="146" x2="146" y2="52" stroke="#7856A6" strokeWidth="8" strokeLinecap="round" />
          <path d="M146 52c22 14 26 42 16 62" stroke="#C5B2DC" strokeWidth="2.5" strokeDasharray="4 4" fill="none" />
          {/* Feathers */}
          <path d="M162 110c16-10 24 2 10 18-10 11-18 0-10-18Z" fill="#F6A6B5" />
          <path d="M158 112c-16-6-22 8-8 20 10 8 16-4 8-20Z" fill="#7856A6" />
          <circle cx="160" cy="110" r="6" fill="#FFD166" />
        </g>
      );

    case 'cat-collar':
      return (
        <g>
          <ellipse cx="110" cy="96" rx="54" ry="30" stroke="#F49FB1" strokeWidth="15" fill="none" />
          <ellipse cx="110" cy="96" rx="54" ry="30" stroke="#E07C95" strokeWidth="2" strokeDasharray="6 6" fill="none" />
          {/* Buckle */}
          <rect x="96" y="58" width="28" height="16" rx="5" fill="#7856A6" />
          {/* Bell */}
          <circle cx="110" cy="134" r="14" fill="#FFD166" stroke="#E0A526" strokeWidth="2.5" />
          <line x1="96" y1="134" x2="124" y2="134" stroke="#E0A526" strokeWidth="2" />
          <circle cx="110" cy="140" r="3" fill="#8C6010" />
        </g>
      );

    case 'scratch-post':
      return (
        <g>
          {/* Base */}
          <rect x="64" y="132" width="92" height="18" rx="9" fill="#7856A6" />
          {/* Rope post */}
          <rect x="96" y="56" width="28" height="78" rx="6" fill="#E8C99E" />
          {[66, 78, 90, 102, 114, 124].map((y) => (
            <line key={y} x1="96" y1={y} x2="124" y2={y + 3} stroke="#C79F6A" strokeWidth="2.5" />
          ))}
          {/* Top perch */}
          <rect x="76" y="42" width="68" height="18" rx="9" fill="#F6A6B5" />
          {/* Dangling ball */}
          <line x1="134" y1="60" x2="146" y2="96" stroke="#7856A6" strokeWidth="2.2" />
          <circle cx="146" cy="104" r="11" fill="#F6A6B5" stroke="#DE7A92" strokeWidth="2" />
        </g>
      );

    case 'dental-chews':
      return (
        <g>
          <g transform="rotate(-18 96 102)">
            <rect x="52" y="88" width="98" height="22" rx="11" fill="#72C49A" />
            {[68, 82, 96, 110, 124, 138].map((x) => (
              <line key={x} x1={x} y1="90" x2={x} y2="108" stroke="#4D9E75" strokeWidth="2.5" />
            ))}
          </g>
          <g transform="rotate(14 126 106)">
            <rect x="76" y="96" width="96" height="22" rx="11" fill="#5DB287" />
            {[92, 106, 120, 134, 148, 160].map((x) => (
              <line key={x} x1={x} y1="98" x2={x} y2="116" stroke="#3F8D66" strokeWidth="2.5" />
            ))}
          </g>
          <path d="M158 46l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" fill="#72C49A" />
        </g>
      );

    case 'paw-balm':
      return (
        <g>
          <ellipse cx="110" cy="118" rx="52" ry="22" fill="#7856A6" />
          <ellipse cx="110" cy="96" rx="52" ry="24" fill="#F6A6B5" />
          <ellipse cx="110" cy="96" rx="40" ry="17" fill="#FFFDFB" />
          {/* Tiny purple paw in center */}
          <g transform="translate(94 82) scale(0.5)">
            <ellipse cx="17" cy="24" rx="6.5" ry="8.5" fill="#7856A6" />
            <ellipse cx="29" cy="15" rx="6.2" ry="8.5" fill="#7856A6" />
            <ellipse cx="42" cy="17" rx="6.2" ry="8.5" fill="#7856A6" />
            <ellipse cx="51" cy="28" rx="6" ry="8" fill="#7856A6" />
            <path d="M17 44c0-8.5 7.5-15 16-15s16 6.5 16 15c0 7-6 11-11 11-2.5 0-3.8-1-5-1s-2.5 1-5 1c-5 0-11-4-11-11Z" fill="#7856A6" />
          </g>
        </g>
      );

    case 'plush-bone':
      return (
        <g transform="rotate(-14 110 98)">
          <circle cx="62" cy="84" r="18" fill="#F6A6B5" />
          <circle cx="62" cy="110" r="18" fill="#F6A6B5" />
          <circle cx="158" cy="84" r="18" fill="#F6A6B5" />
          <circle cx="158" cy="110" r="18" fill="#F6A6B5" />
          <rect x="64" y="78" width="92" height="38" rx="8" fill="#F6A6B5" />
          {/* Stitched plush seam */}
          <rect x="74" y="86" width="72" height="22" rx="11" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="5 5" fill="none" />
          <circle cx="110" cy="97" r="6" fill="#7856A6" />
        </g>
      );

    case 'feeding-bowl':
      return (
        <g>
          <path d="M48 92h124l12 46a10 10 0 0 1-10 12H46a10 10 0 0 1-10-12l12-46Z" fill="#7856A6" />
          <ellipse cx="110" cy="92" rx="62" ry="18" fill="#9E7EC9" />
          <ellipse cx="110" cy="92" rx="50" ry="12" fill="#523479" />
          {/* Kibble pile */}
          <circle cx="90" cy="90" r="6" fill="#C4874C" />
          <circle cx="105" cy="88" r="6.5" fill="#DDA46A" />
          <circle cx="122" cy="89" r="6" fill="#B5753C" />
          <circle cx="114" cy="94" r="5.5" fill="#C4874C" />
          {/* White bone emblem */}
          <path d="M98 124c-3-4 0-8 4-5 3-2 13-2 16 0 4-3 7 1 4 5 2 3-1 7-5 5-3 2-11 2-14 0-4 2-7-2-5-5Z" fill="#FFF8FA" />
        </g>
      );

    case 'bandana':
      return (
        <g>
          <path d="M44 62h132l-66 86-66-86Z" fill="#7856A6" />
          <path d="M44 62h132l-10 15H54L44 62Z" fill="#5E3E8C" />
          {/* Subtle paw dots */}
          <g transform="translate(88 86) scale(0.7)">
            <ellipse cx="17" cy="24" rx="6.5" ry="8.5" fill="#F6A6B5" />
            <ellipse cx="29" cy="15" rx="6.2" ry="8.5" fill="#F6A6B5" />
            <ellipse cx="42" cy="17" rx="6.2" ry="8.5" fill="#F6A6B5" />
            <ellipse cx="51" cy="28" rx="6" ry="8" fill="#F6A6B5" />
            <path d="M17 44c0-8.5 7.5-15 16-15s16 6.5 16 15c0 7-6 11-11 11-2.5 0-3.8-1-5-1s-2.5 1-5 1c-5 0-11-4-11-11Z" fill="#F6A6B5" />
          </g>
        </g>
      );

    case 'dog-leash':
      return (
        <g>
          <path
            d="M64 134c-16-24 6-52 38-46 32 6 60-20 46-46"
            stroke="#7856A6"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="64" cy="134" r="18" stroke="#F6A6B5" strokeWidth="10" fill="none" />
          {/* Metal clasp */}
          <rect x="138" y="28" width="18" height="22" rx="9" fill="#CFC8DB" stroke="#8C809F" strokeWidth="2.5" />
          <line x1="147" y1="50" x2="147" y2="62" stroke="#8C809F" strokeWidth="4" strokeLinecap="round" />
        </g>
      );

    default:
      return (
        <g transform="translate(66 44) scale(1.4)">
          <ellipse cx="17" cy="24" rx="6.5" ry="8.5" fill="#7856A6" />
          <ellipse cx="29" cy="15" rx="6.2" ry="8.5" fill="#7856A6" />
          <ellipse cx="42" cy="17" rx="6.2" ry="8.5" fill="#7856A6" />
          <ellipse cx="51" cy="28" rx="6" ry="8" fill="#7856A6" />
          <path d="M17 44c0-8.5 7.5-15 16-15s16 6.5 16 15c0 7-6 11-11 11-2.5 0-3.8-1-5-1s-2.5 1-5 1c-5 0-11-4-11-11Z" fill="#F6A6B5" />
        </g>
      );
  }
}
