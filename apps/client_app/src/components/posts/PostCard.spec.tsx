/// <reference types="jest" />

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PostCard from './PostCard';
import type { PostItem } from '../../types/post';
import '@testing-library/jest-dom';

jest.mock('../comments/CommentsSection', () => ({
  __esModule: true,
  default: function MockCommentsSection() {
    return <div data-testid="comments-section">Comments section</div>;
  },
}));

jest.mock('../../utils/render-mentions', () => ({
  renderMentions: (content: string) => content,
}));

jest.mock('../../utils/resolve-asset-url', () => ({
  resolveAssetUrl: (path?: string) => path,
}));

describe('PostCard', () => {
  const post = {
    id: 'post-1',
    profileId: 'profile-1',
    content: 'Hello world',
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
    isArchived: false,
    profile: {
      id: 'profile-1',
      username: 'john',
      displayName: 'John Doe',
      avatarUrl: null,
    },
    assets: [],
    _count: {
      likes: 2,
      comments: 3,
    },
  } as PostItem;

  it('should render post content and author', () => {
    render(<PostCard post={post} />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Hello world')).toBeInTheDocument();
    expect(screen.getByText('Appreciate (2)')).toBeInTheDocument();
    expect(screen.getByText('Discuss (3)')).toBeInTheDocument();
  });

  it('should call onLike when like button is clicked', () => {
    const onLike = jest.fn();

    render(<PostCard post={post} onLike={onLike} />);

    fireEvent.click(screen.getByText('Appreciate (2)'));

    expect(onLike).toHaveBeenCalledWith('post-1');
  });

  it('should show comments after clicking comment button', () => {
    render(<PostCard post={post} />);

    fireEvent.click(screen.getByText('Discuss (3)'));

    expect(screen.getByTestId('comments-section')).toBeInTheDocument();
  });

  it('should render edit and delete buttons for own post', () => {
    render(<PostCard post={post} isOwnPost />);

    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('should call onEdit with trimmed content', async () => {
    const onEdit = jest.fn().mockResolvedValue(undefined);

    render(<PostCard post={post} isOwnPost onEdit={onEdit} />);

    fireEvent.click(screen.getByText('Edit'));

    const textarea = screen.getByDisplayValue('Hello world');
    fireEvent.change(textarea, {
      target: {
        value: ' Updated post ',
      },
    });

    fireEvent.click(screen.getByText('Save'));

    await waitFor(() => {
      expect(onEdit).toHaveBeenCalledWith('post-1', 'Updated post');
    });
  });
});
