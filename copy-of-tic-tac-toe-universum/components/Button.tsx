import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  // Removed active:scale-95 to prevent size changes on click
  const baseStyles = "px-6 py-3 rounded-xl font-bold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed border";
  
  const variants = {
    primary: "bg-cyan-500 hover:bg-cyan-400 text-black border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]",
    secondary: "bg-white/10 text-white border-white/20 hover:bg-white/20 hover:border-white/40 backdrop-blur-sm",
    danger: "bg-rose-500 hover:bg-rose-400 text-white border-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.5)]",
    ghost: "text-slate-300 hover:text-white border-transparent hover:bg-white/10"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};