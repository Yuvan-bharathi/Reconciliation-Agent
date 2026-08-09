import React, { useEffect, useState } from 'react';
import { flexRender, getCoreRowModel, getSortedRowModel, getFilteredRowModel, useReactTable } from '@tanstack/react-table';
import { Search, ArrowUpDown } from 'lucide-react';
import { motion } from 'framer-motion';

const API_URL = 'http://localhost:8000/api';

const ReconciliationTable = () => {
  const [data, setData] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/transactions`)
      .then(res => res.json())
      .then(data => setData(data));
  }, []);

  const columns = [
    {
      accessorKey: 'transaction_id',
      header: 'Transaction ID',
      cell: info => <span className="font-semibold text-blue-600">{info.getValue()}</span>,
    },
    {
      accessorKey: 'lms_amount',
      header: 'LMS Amount',
      cell: info => `₹${info.getValue().toLocaleString()}`,
    },
    {
      accessorKey: 'bank_amount',
      header: 'Bank Amount',
      cell: info => `₹${info.getValue().toLocaleString()}`,
    },
    {
      accessorKey: 'ledger_journal_id',
      header: 'Ledger Ref',
      cell: info => info.getValue() || <span className="text-gray-400 italic">Not Posted</span>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: info => {
        const val = info.getValue();
        return (
          <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
            val === 'MATCH' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 
            'bg-rose-50 text-rose-700 border border-rose-200'
          }`}>
            {val}
          </span>
        );
      },
    },
    {
      accessorKey: 'confidence',
      header: 'Confidence',
      cell: info => {
        const val = info.getValue();
        let colorClass = 'text-emerald-600';
        if (val < 95) colorClass = 'text-amber-600';
        if (val < 85) colorClass = 'text-red-600';
        return <span className={`font-bold ${colorClass}`}>{val}%</span>;
      },
    },
    {
      accessorKey: 'priority',
      header: 'Priority',
      cell: info => {
        const val = info.getValue();
        if (val === 'NONE') return <span className="text-gray-400">-</span>;
        
        let colors = 'bg-gray-100 text-gray-600';
        if (val === 'CRITICAL') colors = 'bg-red-100 text-red-700 font-bold';
        if (val === 'HIGH') colors = 'bg-orange-100 text-orange-700 font-bold';
        if (val === 'MEDIUM') colors = 'bg-amber-100 text-amber-700 font-bold';
        if (val === 'LOW') colors = 'bg-blue-100 text-blue-700 font-bold';
        
        return <span className={`px-2 py-1 rounded text-[10px] ${colors}`}>{val}</span>;
      },
    },
    {
      accessorKey: 'age_days',
      header: 'Age',
      cell: info => {
        const val = info.getValue();
        return val ? <span className="text-gray-600">{val} Days</span> : <span className="text-gray-400">-</span>;
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Reconciliation Ledger</h2>
          <p className="text-gray-500 text-sm mt-1">Showing sample of recent matches and breaks.</p>
        </div>
        
        <div className="relative w-72">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input 
            type="text" 
            value={globalFilter ?? ''}
            onChange={e => setGlobalFilter(e.target.value)}
            placeholder="Search transactions..." 
            className="w-full bg-white text-gray-900 border border-gray-200 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm shadow-sm transition-all"
          />
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id} onClick={header.column.getToggleSortingHandler()} className="px-6 py-4 font-semibold cursor-pointer hover:text-gray-900 transition-colors">
                      <div className="flex items-center gap-2">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <ArrowUpDown size={14} className="text-gray-400" />
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-800">
              {table.getRowModel().rows.map(row => (
                <tr key={row.id} className="hover:bg-blue-50/50 transition-colors">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default ReconciliationTable;
