import type { ComputedRef } from 'vue';

import type { SearchForm } from '../constants';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { watch } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';

/**
 * 审批页五个 Tab 共用的客户端分页表。
 * 列、过滤和插槽留在各自的 Tab；这里只负责切片分页，以及数据或筛选变化时刷新。
 */
export function useClientPagedGrid<T extends Record<string, any>>(
  source: { data: T[]; searchForm: SearchForm },
  options: {
    columns: ComputedRef<VxeGridProps<T>['columns']>;
    getRows: () => T[];
    id: string;
  },
) {
  const [BasicTable, tableApi] = useVbenVxeGrid<T>({
    gridOptions: {
      id: options.id,
      rowConfig: { keyField: 'id' },
      columns: options.columns.value,
      proxyConfig: {
        enabled: true,
        ajax: {
          query: ({
            page,
          }: {
            page: { currentPage: number; pageSize: number };
          }) => {
            const { currentPage, pageSize } = page;
            const filtered = options.getRows();
            const start = (currentPage - 1) * pageSize;
            return Promise.resolve({
              items: filtered.slice(start, start + pageSize),
              total: filtered.length,
            });
          },
        },
      },
      pagerConfig: { pageSize: 10, pageSizes: [10, 20, 50] },
      toolbarConfig: { custom: true },
    },
  });

  watch(
    () => [
      source.data,
      source.searchForm.keyword,
      source.searchForm.status,
      source.searchForm.leave_type,
      source.searchForm.department,
      source.searchForm.region,
    ],
    () => tableApi.query(),
    { deep: true },
  );

  watch(options.columns, (columns) => {
    tableApi.setGridOptions({ columns });
  });

  return BasicTable;
}
