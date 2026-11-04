import { Activity, Bone, HeartPulse, Scan, Stethoscope, Waves } from 'lucide-react';

const ICONS = {
  scan: Scan,
  activity: Activity,
  bone: Bone,
  stethoscope: Stethoscope,
  'heart-pulse': HeartPulse,
  waves: Waves,
};

export default function ServiceIcon({ name, size = 20, className = '' }) {
  const Icon = ICONS[name] || Stethoscope;
  return <Icon size={size} className={className} aria-hidden />;
}
