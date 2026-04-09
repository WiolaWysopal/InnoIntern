'use client';

import { useState } from 'react';
import { followProfile, unfollowProfile } from '../../lib/follows-api';
import { FollowButtonProps } from '../../interfaces/follow-button-props';

export default function FollowButton({
  profileId,
  token,
  isFollowingInitial,
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(isFollowingInitial);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (!token) return;

    try {
      setLoading(true);

      if (isFollowing) {
        await unfollowProfile(profileId, token);
        setIsFollowing(false);
      } else {
        await followProfile(profileId, token);
        setIsFollowing(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="rounded-md bg-blue-600 px-4 py-2 text-white"
    >
      {loading ? 'Loading...' : isFollowing ? 'Unfollow' : 'Follow'}
    </button>
  );
}
