import { User } from '../../types';

interface AvatarProps {
  user: User;
  size?: 'sm' | 'md';
}

const roleColors: Record<string, string> = {
  PO: 'bg-purple-500',
  DEV: 'bg-blue-500',
  QA: 'bg-green-500'
};

export const Avatar = ({ user, size = 'sm' }: AvatarProps) => {
  const sizeClass = size === 'sm' ? 'w-6 h-6 text-xs' : 'w-8 h-8 text-sm';
  const initials = user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const bg = roleColors[user.role] || 'bg-slate-500';

  return (
    <div
      className={`${sizeClass} ${bg} rounded-full flex items-center justify-center font-bold text-white flex-shrink-0`}
      title={`${user.name} (${user.role})`}
    >
      {initials}
    </div>
  );
};
