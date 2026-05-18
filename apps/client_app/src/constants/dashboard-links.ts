import { APP_ROUTES } from './routes';

export const DASHBOARD_LINKS = [
  {
    title: 'Archive',
    description: 'Browse archive entries, discoveries, and discussions.',
    href: APP_ROUTES.feed,
  },
  {
    title: 'Contributor profile',
    description: 'View your profile and contribution history.',
    href: APP_ROUTES.profile,
  },
  {
    title: 'Contributors',
    description: 'Discover people contributing to the archive.',
    href: APP_ROUTES.findPeople,
  },
  {
    title: 'Updates',
    description: 'Review mentions, activity, and archive updates.',
    href: APP_ROUTES.notifications,
  },
  {
    title: 'Edit profile',
    description: 'Update your contributor information and preferences.',
    href: APP_ROUTES.profileEdit,
  },
  {
    title: 'Contribution requests',
    description: 'Manage incoming collaboration and follow requests.',
    href: APP_ROUTES.profileRequests,
  },
  {
    title: 'Collaborations',
    description: 'Discuss discoveries with contributors in real time.',
    href: APP_ROUTES.chats,
  },
];
