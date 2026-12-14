export function MitraLogo({ light = true, size = 'md' }: { light?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const imgH = size === 'lg' ? 'h-12' : size === 'sm' ? 'h-8' : 'h-10';
  const badge = size === 'sm' ? 'text-[9px] px-1.5 py-0.5' : 'text-[10px] px-2 py-0.5';
  return (
    <div className={"flex items-center gap-2.5 select-none"}>
      <img
        src={light ? '/brand/logo-white.svg' : '/brand/logo-horizontal.svg'}
        alt="PASARIN"
        className={imgH + ' w-auto'}
        draggable={false}
      />
      <span className={badge + " rounded-full font-bold tracking-wide uppercase " + (light ? 'bg-white/15 text-[#8FE0D2] border border-white/20' : 'bg-[#E6F4F4] text-[#087E83] border border-[#C5E5DF]')}>
        Mitra
      </span>
    </div>
  );
}

export function StoreIllustration(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 280 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#087E83" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#087E83" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="140" cy="182" rx="120" ry="10" fill="#087E83" fillOpacity="0.15" />
      <rect x="190" y="70" width="14" height="70" rx="3" fill="#087E83" fillOpacity="0.25" />
      <rect x="210" y="50" width="14" height="90" rx="3" fill="#087E83" fillOpacity="0.35" />
      <rect x="230" y="30" width="14" height="110" rx="3" fill="#087E83" fillOpacity="0.5" />
      <path d="M197 65 L217 45 L237 25" stroke="#087E83" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M231 25h8v8" stroke="#087E83" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="55" y="85" width="120" height="90" rx="4" fill="#EEF9F7" stroke="#C5E5DF" strokeWidth="1.5" />
      <rect x="100" y="125" width="30" height="50" rx="3" fill="#183B56" />
      <circle cx="125" cy="152" r="2" fill="#FBBF24" />
      <rect x="65" y="125" width="26" height="22" rx="3" fill="#DDEAF7" stroke="#C9D8EA" />
      <line x1="78" y1="125" x2="78" y2="147" stroke="#C9D8EA" />
      <line x1="65" y1="136" x2="91" y2="136" stroke="#C9D8EA" />
      <rect x="139" y="125" width="26" height="22" rx="3" fill="#DDEAF7" stroke="#C9D8EA" />
      <line x1="152" y1="125" x2="152" y2="147" stroke="#C9D8EA" />
      <line x1="139" y1="136" x2="165" y2="136" stroke="#C9D8EA" />
      <path d="M45 90 L115 60 L185 90 Z" fill="#087E83" />
      <path d="M45 90h140v12H45z" fill="#087E83" />
      <path d="M45 102c10 10 20 10 28 0c10 10 20 10 28 0c10 10 20 10 28 0c10 10 20 10 28 0c10 10 18 10 28 0v-12H45v12Z" fill="#E6F4F4" />
      <path d="M45 102c10 10 20 10 28 0" stroke="#087E83" strokeWidth="1.2" />
      <path d="M73 102c10 10 20 10 28 0" stroke="#087E83" strokeWidth="1.2" />
      <path d="M101 102c10 10 20 10 28 0" stroke="#087E83" strokeWidth="1.2" />
      <path d="M129 102c10 10 20 10 28 0" stroke="#087E83" strokeWidth="1.2" />
      <path d="M157 102c10 10 18 10 28 0" stroke="#087E83" strokeWidth="1.2" />
      <rect x="88" y="98" width="54" height="20" rx="4" fill="#183B56" />
      <text x="115" y="112" textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFFFFF">TOKO</text>
      <rect x="35" y="150" width="12" height="25" rx="2" fill="#C9A87C" />
      <ellipse cx="41" cy="142" rx="14" ry="14" fill="#7CB587" />
      <ellipse cx="34" cy="150" rx="10" ry="10" fill="#68A876" />
      <ellipse cx="50" cy="150" rx="9" ry="9" fill="#5E9E6C" />
    </svg>
  );
}
