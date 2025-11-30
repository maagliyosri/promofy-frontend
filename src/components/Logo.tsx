import React from 'react';

interface LogoProps {
  className?: string;
  textClassName?: string;
}

const Logo: React.FC<LogoProps> = ({
  className = "h-24 w-24", // Increased from h-8 w-8
  textClassName = "text-2xl font-bold" // Slightly larger text if you add it later
}) => {
  return (
    <div className="flex items-center space-x-2">
      <img 
        src="/logo.png" 
        alt="Promofy Logo" 
        className={className}
      />
    </div>
  );
};

export default Logo;
