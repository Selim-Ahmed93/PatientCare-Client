import {
  Activity,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  Hospital,
  Pill,
  ScanFace,
  Stethoscope,
  Syringe,
} from "lucide-react";

function normalizeIconKey(iconName?: string | null): string {
  return iconName?.trim().toLowerCase() ?? "";
}

interface DepartmentIconProps {
  icon?: string | null;
  className?: string;
}

export function DepartmentIcon({ icon, className }: DepartmentIconProps) {
  const key = normalizeIconKey(icon);
  const commonProps = { "aria-hidden": true, className } as const;

  switch (key) {
    case "heart-pulse":
    case "heart":
    case "cardiology":
      return <HeartPulse {...commonProps} />;
    case "brain":
    case "neurology":
      return <Brain {...commonProps} />;
    case "baby":
    case "pediatrics":
      return <Baby {...commonProps} />;
    case "scan-face":
    case "dermatology":
      return <ScanFace {...commonProps} />;
    case "bone":
    case "orthopedics":
      return <Bone {...commonProps} />;
    case "eye":
    case "ophthalmology":
      return <Eye {...commonProps} />;
    case "ear":
    case "ent":
      return <Ear {...commonProps} />;
    case "activity":
      return <Activity {...commonProps} />;
    case "hospital":
      return <Hospital {...commonProps} />;
    case "pill":
    case "pharmacy":
      return <Pill {...commonProps} />;
    case "syringe":
      return <Syringe {...commonProps} />;
    case "stethoscope":
    case "general-medicine":
    default:
      return <Stethoscope {...commonProps} />;
  }
}
