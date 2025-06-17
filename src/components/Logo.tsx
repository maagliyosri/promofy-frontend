
import React from 'react';
import { Car } from 'lucide-react';

interface LogoProps {
  className?: string;
  textClassName?: string;
}

const Logo: React.FC<LogoProps> = ({ className = "h-8 w-8", textClassName = "text-xl font-bold" }) => {
  return (
    <div className="flex items-center space-x-2">
      <div className="bg-gradient-to-br from-blue-500 to-teal-500 rounded-lg p-1.5">
        <Car className={`text-white ${className}`} />
      </div>
      <span className={`bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent ${textClassName}`}>
        PARK_IT
      </span>
    </div>
  );
};

export default Logo;
