import { Search, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Trash2, Edit2, Eye } from 'lucide-react';
import { useState, useMemo } from 'react';

export default function DataTable({
  data = [],
  columns = [],
  keyField = 'id',
  onEdit,
  onView,
  onDelete,
  onToggleActive,
  onMove,
  photo,
  searchFields = [],
  title = 'Items',
  emptyMessage = 'No items found.',
  pageSize: initialPageSize = 50,
}) {
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const filteredData = useMemo(() => {
    if (!search.trim()) return data;
    const query = search.toLowerCase();
    return data.filter((row) => {
      if (searchFields && searchFields.length > 0) {
        return searchFields.some((field) => {
          const value = row[field];
          return value !== null && value !== undefined && String(value).toLowerCase().includes(query);
        });
      }
      return Object.values(row).some(
        (value) => value !== null && value !== undefined && String(value).toLowerCase().includes(query)
      );
    });
  }, [data, search, searchFields]);

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const [prevFilter, setPrevFilter] = useState({ search, pageSize });
  if (prevFilter.search !== search || prevFilter.pageSize !== pageSize) {
    setPrevFilter({ search, pageSize });
    setCurrentPage(1);
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {filteredData.length} {filteredData.length === 1 ? 'item' : 'items'}
          </span>
        </div>
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              {photo && <th className="w-24 px-4 py-3"><span className="sr-only">Photo</span></th>}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left font-semibold text-slate-600 uppercase tracking-wider text-xs"
                  style={{ width: col.width }}
                >
                  {col.label}
                </th>
              ))}
              {onToggleActive && <th className="px-4 py-3 text-left font-semibold text-slate-600 uppercase tracking-wider text-xs">Website</th>}
              <th className="px-4 py-3 text-right font-semibold text-slate-600 uppercase tracking-wider text-xs w-24">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 3} className="px-4 py-12 text-center text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map((row, i) => (
                <tr key={row[keyField]} className="hover:bg-slate-50 transition-colors">
                  {photo && <td className="px-4 py-3">{photo(row) && <img src={photo(row)} alt="" loading="lazy" className={`h-12 w-20 rounded-md border border-slate-200 bg-slate-50 object-cover ${row.isActive ? '' : 'opacity-50'}`} />}</td>}
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-slate-700">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                  {onToggleActive && (
                    <td className="px-4 py-3">
                      <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${row.isActive ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'}`}>{row.isActive ? 'On the website' : 'Hidden'}</span>
                    </td>
                  )}
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {onMove && !search.trim() && row.isActive && [[-1, 'up', ChevronUp], [1, 'down', ChevronDown]].map(([step, word, Icon]) => (
                        <button key={word} onClick={() => onMove(row, step)} disabled={!data[(currentPage - 1) * pageSize + i + step]?.isActive} aria-label={`Move ${word}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-25 disabled:hover:bg-transparent">
                          <Icon className="h-4 w-4" />
                        </button>
                      ))}
                      {onView && (
                        <button
                          onClick={() => onView(row)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                          aria-label="View"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      )}
                      {onEdit && (
                        <button
                          onClick={() => onEdit(row)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                          aria-label="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      )}
                      {onToggleActive && (
                        <button onClick={() => onToggleActive(row)} className="px-2.5 py-1 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100">
                          {row.isActive ? 'Hide' : 'Show'}
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => onDelete(row)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
          <span>
            Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredData.length)} of {filteredData.length} results
          </span>
          <span className="text-slate-300">|</span>
          <span className="font-medium text-slate-700">
            Page {currentPage} of {totalPages}
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-600">
            {filteredData.length} {filteredData.length === 1 ? 'item' : 'items'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-500">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
              className="text-sm border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              {[10, 25, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm text-slate-600 font-medium min-w-[3rem] text-center">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}