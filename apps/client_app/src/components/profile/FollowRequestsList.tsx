'use client';

import { FollowRequestsListProps } from '../../interfaces/follow-requests-list-props';

export default function FollowRequestsList({
  requests,
  onAccept,
  onReject,
}: FollowRequestsListProps) {
  if (!requests.length) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
        No pending follow requests.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <div
          key={request.id}
          className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
        >
          <p className="font-semibold text-gray-900">
            {request.followerProfile?.displayName ?? 'Unknown user'}
          </p>
          <p className="text-sm text-gray-500">
            @{request.followerProfile?.username ?? 'unknown'}
          </p>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => void onAccept(request.id)}
              className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
            >
              Accept
            </button>

            <button
              type="button"
              onClick={() => void onReject(request.id)}
              className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
