import { APP_ROUTES } from './routes';

export const DASHBOARD_LINKS = [
  {
    title: 'Feed',
    description: 'View posts from you and followed profiles.',
    href: APP_ROUTES.feed,
  },
  {
    title: 'My profile',
    description: 'Check your public profile and your posts.',
    href: APP_ROUTES.profile,
  },
  {
    title: 'Find people',
    description: 'Discover users and follow new profiles.',
    href: APP_ROUTES.findPeople,
  },
  {
    title: 'Notifications',
    description: 'Review mentions and follow requests.',
    href: APP_ROUTES.notifications,
  },
  {
    title: 'Edit profile',
    description: 'Update bio, avatar and privacy settings.',
    href: APP_ROUTES.profileEdit,
  },
  {
    title: 'Follow requests',
    description: 'Accept or reject private profile requests.',
    href: APP_ROUTES.profileRequests,
  },

  {
    title: 'Chats',
    description: 'Chat with users and groups in real time.',
    href: APP_ROUTES.chats,
  },
];
