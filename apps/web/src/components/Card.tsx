// src/components/Card.tsx
import React, { ReactNode } from 'react';

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ title, children, className = '' }) => (
  <div className={`data-card ${className}`}>
    {title && <h3 style={{ fontWeight: 700, color: 'var(--color-text)', marginBottom: '0.75rem', fontSize: '1rem' }}>{title}</h3>}
    {children}
  </div>
);

export default Card;
