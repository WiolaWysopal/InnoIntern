'use client';

import { useState } from 'react';
import { followProfile, unfollowProfile } from '../../lib/follows-api';
import { FollowButtonProps } from '../../interfaces/follow-button-props';
import { FollowState } from '../../enums/follow-state';

export default function FollowButton({
  profileId,
  token,
  isFollowingInitial,
  isRequestedInitial = false,
}: FollowButtonProps & { isRequestedInitial?: boolean }) {
  const [followState, setFollowState] = useState<FollowState>(
    isFollowingInitial
      ? FollowState.FOLLOWING
      : isRequestedInitial
      ? FollowState.REQUESTED
      : FollowState.NOT_FOLLOWING
  );

  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (!token) return;

    try {
      setLoading(true);

      // unfollow
      if (followState === FollowState.FOLLOWING) {
        await unfollowProfile(profileId, token);
        setFollowState(FollowState.NOT_FOLLOWING);
        return;
      }

      // jeśli już request wysłany → nic nie rób
      if (followState === FollowState.REQUESTED) {
        return;
      }

      // follow
      const response = await followProfile(profileId, token);

      if (response?.accepted === true) {
        setFollowState(FollowState.FOLLOWING);
      } else {
        setFollowState(FollowState.REQUESTED);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const buttonLabel =
    followState === FollowState.FOLLOWING
      ? 'Unfollow'
      : followState === FollowState.REQUESTED
      ? 'Requested'
      : 'Follow';

  return (
    <button
      onClick={handleClick}
      disabled={loading || followState === FollowState.REQUESTED}
      className="rounded-md bg-blue-600 px-4 py-2 text-white"
    >
      {loading ? 'Loading...' : buttonLabel}
    </button>
  );
}
