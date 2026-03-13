import { 
  Plane, 
  Globe, 
  MapPin, 
  Ticket, 
  CreditCard, 
  Star, 
  Compass, 
  CloudSun,
  Luggage,
  PlaneTakeoff,
  PlaneLanding,
  Navigation
} from 'lucide-react';

const icons = [
  { Icon: Plane, size: 24 },
  { Icon: Globe, size: 28 },
  { Icon: MapPin, size: 20 },
  { Icon: Ticket, size: 22 },
  { Icon: CreditCard, size: 24 },
  { Icon: Star, size: 18 },
  { Icon: Compass, size: 26 },
  { Icon: CloudSun, size: 24 },
  { Icon: Luggage, size: 22 },
  { Icon: PlaneTakeoff, size: 28 },
  { Icon: PlaneLanding, size: 26 },
  { Icon: Navigation, size: 20 },
];

interface FloatingIconProps {
  index: number;
  Icon: React.ElementType;
  size: number;
}

const FloatingIcon = ({ index, Icon, size }: FloatingIconProps) => {
  // Distribute icons across the screen with varied positions
  const row = Math.floor(index / 4);
  const col = index % 4;
  
  const topBase = 10 + (row * 28);
  const leftBase = 5 + (col * 25);
  
  // Add some randomness
  const topOffset = (index * 7) % 15;
  const leftOffset = (index * 11) % 10;
  
  const animationDelay = index * 0.3;
  const animationDuration = 20 + (index % 5) * 3;

  return (
    <div
      className="absolute text-primary/20 floating-icon"
      style={{
        top: `${topBase + topOffset}%`,
        left: `${leftBase + leftOffset}%`,
        animationDelay: `${animationDelay}s`,
        animationDuration: `${animationDuration}s`,
      }}
    >
      <Icon size={size} strokeWidth={1.5} />
    </div>
  );
};

const FloatingIcons = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {icons.map((item, index) => (
        <FloatingIcon
          key={index}
          index={index}
          Icon={item.Icon}
          size={item.size}
        />
      ))}
    </div>
  );
};

export default FloatingIcons;
