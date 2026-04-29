import type { ProfileItem } from '../../types/profile';
import ProfileStats from './ProfileStats';
import { resolveAssetUrl } from '../../utils/resolve-asset-url';

interface ProfileHeaderProps {
  profile: ProfileItem;
  stats?: {
    postsCount?: number;
    followersCount?: number;
    followingCount?: number;
  };
}

export default function ProfileHeader({ profile, stats }: ProfileHeaderProps) {
  const avatarSrc = resolveAssetUrl(profile.avatarUrl);

  return (
    <div className="profile-box">
      <div className="flex items-center gap-4">
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={`${profile.displayName || profile.username} avatar`}
            className="h-20 w-20 rounded-full object-cover ring-2 ring-gray-200"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 text-xl font-bold text-gray-500 ring-2 ring-gray-200">
            {(profile.displayName || profile.username).charAt(0).toUpperCase()}
          </div>
        )}

        <div>
          <h2 className="text-xl font-bold">{profile.displayName}</h2>
          <p className="text-gray-500">@{profile.username}</p>
        </div>
      </div>

      <div className="mt-4">
        <p>
          <strong>Bio:</strong> {profile.bio ?? '-'}
        </p>

        <p>
          <strong>Birthday:</strong> {profile.birthday}
        </p>

        <p>
          <strong>Profile:</strong> {profile.isPublic ? 'Public' : 'Private'}
        </p>
      </div>

      <ProfileStats
        postsCount={stats?.postsCount}
        followersCount={stats?.followersCount}
        followingCount={stats?.followingCount}
      />
    </div>
  );
}
