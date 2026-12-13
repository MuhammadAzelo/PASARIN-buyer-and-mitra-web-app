interface LogoProps {
  inverted?: boolean;
  compact?: boolean;
  className?: string;
}

export function Logo({ inverted = false, compact = false, className = '' }: LogoProps) {
  if (compact) {
    return (
      <img
        src="/brand/logo-icon.svg"
        alt="PASARIN"
        className={className || 'h-9 w-9'}
        draggable={false}
      />
    );
  }

  return (
    <img
      src={inverted ? '/brand/logo-white.svg' : '/brand/logo-horizontal.svg'}
      alt="PASARIN"
      className={className || 'h-9 w-auto'}
      draggable={false}
    />
  );
}
