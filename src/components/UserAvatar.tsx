import React from 'react';
import { User } from 'lucide-react';

interface UserAvatarProps {
  avatarUrl?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  avatarUrl,
  name,
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    xs: 'w-6 h-6 text-xs rounded-lg',
    sm: 'w-8 h-8 text-sm rounded-xl',
    md: 'w-10 h-10 text-base rounded-2xl',
    lg: 'w-14 h-14 text-xl rounded-2xl',
    xl: 'w-20 h-20 text-3xl rounded-3xl',
  };

  const currentSizeClass = sizeClasses[size] || sizeClasses.md;

  // Custom uploaded image (data URL or http URL)
  if (avatarUrl && (avatarUrl.startsWith('data:image') || avatarUrl.startsWith('http') || avatarUrl.startsWith('blob:'))) {
    return (
      <div
        className={`${currentSizeClass} bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200/80 dark:border-slate-700 shadow-xs ${className}`}
      >
        <img
          src={avatarUrl}
          alt={name || '프로필'}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // Default Avatar (Clean Gradient with User Icon / Initial)
  const initial = name && name.trim() !== '학생' && name.trim() !== '사용자' ? name.trim().charAt(0).toUpperCase() : '';

  return (
    <div
      className={`${currentSizeClass} bg-gradient-to-tr from-indigo-500 via-indigo-600 to-slate-700 flex items-center justify-center text-white font-extrabold shadow-xs shrink-0 select-none ${className}`}
    >
      {initial ? <span>{initial}</span> : <User className="w-1/2 h-1/2 stroke-[2.2]" />}
    </div>
  );
};

