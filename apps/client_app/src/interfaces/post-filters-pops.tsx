export interface PostFiltersProps {
  sortBy: 'newest' | 'oldest';
  filterBy: 'all' | 'mine';
  onSortChange: (value: 'newest' | 'oldest') => void;
  onFilterChange: (value: 'all' | 'mine') => void;
}
