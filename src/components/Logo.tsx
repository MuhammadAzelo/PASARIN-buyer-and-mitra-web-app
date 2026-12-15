interface LogoProps {
  inverted?: boolean;
  compact?: boolean;
  className?: string;
}

export function Logo({ inverted = false, compact = false, className = '' }: LogoProps) {
  const mark = (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${
        inverted ? 'h-9 w-9 rounded-xl bg-white p-1 shadow-sm' : 'h-9 w-9'
      }`}
    >
      <img
        src="/brand/logo-mark.png"
        alt="PASARIN"
        width={36}
        height={36}
        className="h-full w-full object-contain"
        draggable={false}
      />
    </span>
  );

  if (compact) {
    return (
      <span className={`inline-flex items-center select-none ${className}`}>
        {mark}
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {mark}
      <div className="flex flex-col justify-center">
        <div
          className={`text-[20px] font-extrabold leading-[1.05] tracking-tight lowercase ${
            inverted ? 'text-white' : 'text-[#163659]'
          }`}
        >
          pasar
          <span className="relative inline-block">
            ı
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-[2px] h-[4.5px] w-[4.5px] -translate-x-1/2 rounded-full bg-[#22C58B]"
            />
          </span>
          n
        </div>
        <div
          className={`mt-1.5 text-[8.5px] font-bold leading-none tracking-[0.09em] uppercase ${
            inverted ? 'text-[#9BE2DC]' : 'text-[#163659]/80'
          }`}
        >
          Budgeting &amp; Belanja Bijak
        </div>
      </div>
    </div>
  );
}
