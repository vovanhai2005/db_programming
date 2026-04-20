import { useState } from 'react';
import { Search as SearchIcon, Filter, ChevronLeft, ChevronRight, Package, Calendar, Loader2, AlertCircle } from 'lucide-react';
import { searchOrders } from '../services/api';

export default function SearchPage() {
  // ── State ───────────────────────────────────────────────────────────────────
  const [filters, setFilters] = useState({
    customerName: '',
    productName: '',
    startDate: '',
    endDate: '',
  });
  const [results, setResults] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleSearch = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const params = { ...filters, page, limit: pagination.limit };
      // Remove empty params
      Object.keys(params).forEach((k) => {
        if (!params[k]) delete params[k];
      });
      const { data } = await searchOrders(params);
      setResults(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
  const formatCurrency = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Search Orders</h1>
        <p className="text-surface-400 text-sm mt-1">Search across customers, products, and order dates</p>
      </div>

      {/* Filter Card */}
      <div className="glass-card p-6 animate-slide-up">
        <div className="flex items-center gap-2 mb-5">
          <Filter size={16} className="text-primary-400" />
          <h2 className="text-sm font-semibold text-surface-200 uppercase tracking-wider">Filters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Customer Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-surface-400">Customer Name</label>
            <input
              id="filter-customer-name"
              type="text"
              placeholder="e.g. Mini Gifts"
              value={filters.customerName}
              onChange={(e) => setFilters((f) => ({ ...f, customerName: e.target.value }))}
              onKeyDown={handleKeyDown}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-surface-900/80 border border-surface-700/50 text-surface-100 placeholder-surface-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/30 transition-all"
            />
          </div>

          {/* Product Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-surface-400">Product Name</label>
            <input
              id="filter-product-name"
              type="text"
              placeholder="e.g. Ferrari"
              value={filters.productName}
              onChange={(e) => setFilters((f) => ({ ...f, productName: e.target.value }))}
              onKeyDown={handleKeyDown}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-surface-900/80 border border-surface-700/50 text-surface-100 placeholder-surface-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/30 transition-all"
            />
          </div>

          {/* Start Date */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-surface-400">From Date</label>
            <input
              id="filter-start-date"
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-surface-900/80 border border-surface-700/50 text-surface-100 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/30 transition-all"
            />
          </div>

          {/* End Date */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-surface-400">To Date</label>
            <input
              id="filter-end-date"
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-surface-900/80 border border-surface-700/50 text-surface-100 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/30 transition-all"
            />
          </div>
        </div>

        {/* Search Button */}
        <div className="mt-5 flex items-center gap-3">
          <button
            id="btn-search"
            onClick={() => handleSearch()}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <SearchIcon size={16} />}
            {loading ? 'Searching...' : 'Search'}
          </button>
          <button
            id="btn-clear-filters"
            onClick={() => {
              setFilters({ customerName: '', productName: '', startDate: '', endDate: '' });
              setResults(null);
              setError(null);
            }}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-surface-400 bg-surface-800/50 hover:bg-surface-700/50 border border-surface-700/30 transition-all cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="glass-card p-4 border-danger-500/30 flex items-center gap-3 text-danger-500">
          <AlertCircle size={18} />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Results Table */}
      {results && (
        <div className="glass-card overflow-hidden animate-slide-up">
          {/* Table Header */}
          <div className="px-6 py-4 border-b border-surface-700/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package size={16} className="text-primary-400" />
              <span className="text-sm font-semibold text-surface-200">
                {pagination.total} order{pagination.total !== 1 ? 's' : ''} found
              </span>
            </div>
            <span className="text-xs text-surface-500">
              Page {pagination.page} of {pagination.totalPages}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <SearchIcon size={40} className="text-surface-600 mx-auto mb-3" />
              <p className="text-surface-400 text-sm">No orders match your filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-700/30">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Order #</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Items</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-surface-400 uppercase tracking-wider">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-800/50">
                  {results.map((order) => {
                    const total = order.items.reduce((sum, i) => sum + i.lineTotal, 0);
                    return (
                      <tr key={order.orderNumber} className="hover:bg-surface-800/30 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-mono font-semibold text-primary-400">#{order.orderNumber}</span>
                        </td>
                        <td className="px-6 py-4 text-surface-300 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <Calendar size={13} className="text-surface-500" />
                            {formatDate(order.orderDate)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-surface-200 font-medium">{order.customer.customerName}</p>
                            <p className="text-surface-500 text-xs">{order.customer.country}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-6 py-4 text-surface-400">
                          {order.items.length} product{order.items.length !== 1 ? 's' : ''}
                        </td>
                        <td className="px-6 py-4 text-right font-semibold text-surface-100">
                          {formatCurrency(total)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-surface-700/30 flex items-center justify-between">
              <button
                id="btn-prev-page"
                onClick={() => handleSearch(pagination.page - 1)}
                disabled={pagination.page <= 1 || loading}
                className="px-4 py-2 rounded-lg text-sm text-surface-300 bg-surface-800/60 hover:bg-surface-700/60 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 transition-all cursor-pointer"
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
                  const p = i + 1;
                  return (
                    <button
                      key={p}
                      onClick={() => handleSearch(p)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                        p === pagination.page
                          ? 'bg-primary-600 text-white'
                          : 'text-surface-400 hover:bg-surface-700/50'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                {pagination.totalPages > 5 && (
                  <span className="text-surface-500 px-2">...</span>
                )}
              </div>
              <button
                id="btn-next-page"
                onClick={() => handleSearch(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages || loading}
                className="px-4 py-2 rounded-lg text-sm text-surface-300 bg-surface-800/60 hover:bg-surface-700/60 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 transition-all cursor-pointer"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Status Badge Component ────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const styles = {
    'Shipped':     'bg-success-500/15 text-success-500 border-success-500/20',
    'Resolved':    'bg-success-500/15 text-success-500 border-success-500/20',
    'In Process':  'bg-primary-500/15 text-primary-400 border-primary-500/20',
    'On Hold':     'bg-warning-500/15 text-warning-500 border-warning-500/20',
    'Disputed':    'bg-danger-500/15 text-danger-500 border-danger-500/20',
    'Cancelled':   'bg-danger-500/15 text-danger-500 border-danger-500/20',
  };
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status] || 'bg-surface-700/30 text-surface-400 border-surface-600/30'}`}>
      {status}
    </span>
  );
}
