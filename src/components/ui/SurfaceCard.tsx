import React, { useRef, useState } from 'react';
import { useLifeOS } from '../../store/LifeOSContext';

interface SurfaceCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  interactive?: boolean;
  elevated?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-3.5',
  md: 'p-5',
  lg: 'p-6',
} as const;

/**
 * Depth-based glassmorphic surface with optional subtle 3D tilt hover.
 * Automatically disables 3D perspective transforms when reduced-motion is active.
 */
export function SurfaceCard({
  children,
  interactive = false,
  elevated = false,
  padding = 'md',
  className = '',
  style,
  ...rest
}: SurfaceCardProps) {
  const { state, effectiveReducedMotion } = useLifeOS();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const canTilt =
    interactive &&
    !effectiveReducedMotion &&
    state.user.preferences.enable3DEffects;

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * 6;
    const rx = (0.5 - y) * 6;
    setTilt({ rx, ry });
  };

  const handleMouseLeave = () => {
    if (tilt.rx !== 0 || tilt.ry !== 0) {
      setTilt({ rx: 0, ry: 0 });
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={[
        elevated ? 'lifeos-surface' : 'lifeos-glass',
        'rounded-2xl transition-all duration-200',
        interactive ? 'hover:border-[var(--border-strong)] cursor-pointer' : '',
        PADDING_MAP[padding],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        ...style,
        transform: canTilt
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
          : undefined,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
