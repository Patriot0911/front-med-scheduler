import { dictionariesConfig } from '@/configs/dictionaries.config';
import { TDictionaryFilters, TDictionaryKey } from '@/interfaces/dictionaries/tables';
import { useQuery } from '@tanstack/react-query';

const NO_FILTERS: TDictionaryFilters = {};

const useDictionariesTableQuery = (
  dictionaryKey: TDictionaryKey,
  page: number = 1,
  search: string = '',
  filters: TDictionaryFilters = NO_FILTERS,
  enabled = true,
) => {
  const config = dictionariesConfig[dictionaryKey];

  return useQuery({
    queryKey: [config.queryKey, page, search, filters],
    queryFn: () => config.fetchList({
      page,
      pageSize: config.pageSize,
      ...(search ? { search, } : {}),
    }, filters),
    placeholderData: (prev) => prev,
    staleTime: 30 * 1000,
    enabled,
  });
}

export default useDictionariesTableQuery;
