interface ProfileStatsProps {
  postsCount?: number;
  followersCount?: number;
  followingCount?: number;
}

export default function ProfileStats({
  postsCount = 0,
  followersCount = 0,
  followingCount = 0,
}: ProfileStatsProps) {
  return (
    <div className="flex gap-6 mt-4">
      <div>
        <p className="text-lg font-semibold">{postsCount}</p>
        <p className="text-sm text-gray-500">Posts</p>
      </div>

      <div>
        <p className="text-lg font-semibold">{followersCount}</p>
        <p className="text-sm text-gray-500">Followers</p>
      </div>

      <div>
        <p className="text-lg font-semibold">{followingCount}</p>
        <p className="text-sm text-gray-500">Following</p>
      </div>
    </div>
  );
}
