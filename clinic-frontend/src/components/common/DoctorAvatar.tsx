import { getInitials } from '../../utils/formatters';

interface DoctorAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-14 w-14 text-base',
};

export function DoctorAvatar({ name, avatarUrl, size = 'md' }: DoctorAvatarProps) {
  const cleanName = name.replace(/^Dr\.\s*/i, '');

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover object-top border border-[#E2E8F0] bg-[#F1F5F9] shrink-0 shadow-sm`}
      />
    );
  }

  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#0F4C81] font-bold flex items-center justify-center shrink-0`}
    >
      {getInitials(cleanName)}
    </div>
  );
}

