import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  fullWidth = false,
  className = '',
  type = 'button'
}) => {
  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    borderRadius: '8px',
    fontWeight: 500,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'all 0.2s ease-in-out',
    border: 'none',
    width: fullWidth ? '100%' : 'auto'
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: '#1a365d',
      color: '#ffffff'
    },
    secondary: {
      backgroundColor: '#edf2f7',
      color: '#2d3748',
      border: '1px solid #e2e8f0'
    },
    danger: {
      backgroundColor: '#e53e3e',
      color: '#ffffff'
    },
    ghost: {
      backgroundColor: 'transparent',
      color: '#2d3748'
    }
  };

  const sizeStyles: Record<string, React.CSSProperties> = {
    small: {
      padding: '6px 12px',
      fontSize: '0.8rem'
    },
    medium: {
      padding: '10px 16px',
      fontSize: '0.9rem'
    },
    large: {
      padding: '14px 24px',
      fontSize: '1rem'
    }
  };

  const combinedStyles: React.CSSProperties = {
    ...baseStyles,
    ...variantStyles[variant],
    ...sizeStyles[size]
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn btn-${variant} btn-${size} ${className}`}
      style={combinedStyles}
    >
      {children}
    </button>
  );
};

export default Button;
