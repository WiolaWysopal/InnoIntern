'use client';

import { FeedFilterBy } from '../../../../../libs/shared/dto/src/enums/filter-by';
import { FeedSortBy } from '../../../../../libs/shared/dto/src/enums/sort-by';
import { PostFiltersProps } from '../../interfaces/post-filters-pops';

export default function PostFilters({
  sortBy,
  filterBy,
  onSortChange,
  onFilterChange,
}: PostFiltersProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="flex items-center gap-2">
        <label htmlFor="sortBy" className="text-sm font-medium text-gray-700">
          Sort
        </label>
        <select
          id="sortBy"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as FeedSortBy)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="newest">Newest discoveries</option>
          <option value="oldest">Oldest discoveries</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="filterBy" className="text-sm font-medium text-gray-700">
          Filter
        </label>
        <select
          id="filterBy"
          value={filterBy}
          onChange={(e) => onFilterChange(e.target.value as FeedFilterBy)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="all">All entries</option>
          <option value="mine">My contributions</option>
        </select>
      </div>
    </div>
  );
}
