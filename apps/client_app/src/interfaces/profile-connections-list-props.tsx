import { ProfileConnectionItem } from './profile-connection-item';

export interface ProfileConnectionsListProps {
  title: string;
  items: ProfileConnectionItem[];
  emptyMessage: string;
}
