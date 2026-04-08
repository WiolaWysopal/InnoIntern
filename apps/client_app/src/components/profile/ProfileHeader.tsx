import type { ProfileItem } from '../../types/profile';
import ProfileStats from './ProfileStats';

interface ProfileHeaderProps {
  profile: ProfileItem;
  stats?: {
    postsCount?: number;
    followersCount?: number;
    followingCount?: number;
  };
}

export default function ProfileHeader({ profile, stats }: ProfileHeaderProps) {
  return (
    <div className="profile-box">
      <h2 className="text-xl font-bold">{profile.displayName}</h2>
      <p className="text-gray-500">@{profile.username}</p>

      <div className="mt-3">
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
