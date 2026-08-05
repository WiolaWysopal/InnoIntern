import { FeedFilterBy } from '../../../../libs/shared/dto/src/enums/filter-by';
import { FeedSortBy } from '../../../../libs/shared/dto/src/enums/sort-by';

export interface PostFiltersProps {
  sortBy: FeedSortBy;
  filterBy: FeedFilterBy;
  onSortChange: (value: FeedSortBy) => void;
  onFilterChange: (value: FeedFilterBy) => void;
}
