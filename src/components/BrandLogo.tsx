interface BrandLogoProps {
  variant?: 'horizontal' | 'stacked';
  light?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = 'horizontal',
  light = true,
  className = '',
}: BrandLogoProps) {
  const textColor = light ? 'text-[#FAF3EA]' : 'text-[#24130B]';
  const subColor = light ? 'text-[#DFC4A6]' : 'text-[#6A4A35]';
  const strokeColor = light ? '#FAF3EA' : '#24130B';

  const cupSvg = (
    <svg
      viewBox="0 0 64 56"
      fill="none"
      className={variant === 'stacked' ? 'h-12 w-14 shrink-0' : 'h-9 w-10 shrink-0'}
      aria-hidden="true"
    >
      {/* Rising steam lines */}
      <path
        d="M25 14C25 10.5 28 9.5 27 5.5"
        stroke={strokeColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M32 13C32 9 35.5 8 34.5 3.5"
        stroke={strokeColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Coffee cup bowl */}
      <path
        d="M14 21H45V30.5C45 38.5 38.5 44 29.5 44C20.5 44 14 38.5 14 30.5V21Z"
        fill={strokeColor}
      />
      {/* Cup handle */}
      <path
        d="M45 24H49.5C52.5 24 54.5 26.2 54.5 29C54.5 31.8 52.5 34 49.5 34H44.5"
        stroke={strokeColor}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Saucer */}
      <path
        d="M10 47.5C15 50.2 44 50.2 49 47.5"
        stroke={strokeColor}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );

  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center text-center select-none ${className}`}>
        {cupSvg}
        <span
          className={`font-brand-serif text-2xl font-bold tracking-[0.14em] leading-none mt-1.5 ${textColor}`}
          dir="ltr"
        >
          BASATA
        </span>
        <span className={`text-[11px] tracking-[0.06em] mt-1 ${subColor}`} dir="ltr">
          Restaurant &amp; Cafe
        </span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      {cupSvg}
      <div className="flex flex-col leading-none text-left" dir="ltr">
        <span className={`font-brand-serif text-xl font-bold tracking-[0.12em] ${textColor}`}>
          BASATA
        </span>
        <span className={`text-[10px] tracking-[0.04em] mt-0.5 ${subColor}`}>
          Restaurant &amp; Cafe
        </span>
      </div>
    </div>
  );
}
