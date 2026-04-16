import { PendingFollowRequestItem } from '../lib/follows-api';

export interface FollowRequestsListProps {
  requests: PendingFollowRequestItem[];
  onAccept: (followId: string) => Promise<void>;
  onReject: (followId: string) => Promise<void>;
}
