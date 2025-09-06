import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, DollarSign, Package, Truck, FileText, Calculator, Download, Trash2, Edit3, Plus, Search } from 'lucide-react';

const ImportCostForm = () => {
  const [formData, setFormData] = useState({
    month: '',
    year: new Date().getFullYear(),
    supplier: '',
    invoiceNumber: '',
    currency: 'USD',
    exchangeRate: 1,
    freight: '',
    duty: '',
    clearance: '',
    insurance: '',
    storage: '',
    handling: '',
    otherCharges: '',
    description: '',
    category: '',
    weight: '',
    quantity: ''
  });

  const [entries, setEntries] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [errors, setErrors] = useState({});

  const categories = ['Electronics', 'Textiles', 'Machinery', 'Raw Materials', 'Consumer Goods', 'Automotive', 'Chemical', 'Other'];
  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'INR'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  useEffect(() => {
    const savedEntries = JSON.parse(localStorage.getItem('importCostEntries') || '[]');
    setEntries(savedEntries);
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.month) newErrors.month = 'Month is required';
    if (!formData.supplier) newErrors.supplier = 'Supplier is required';
    if (!formData.invoiceNumber) newErrors.invoiceNumber = 'Invoice number is required';
    if (!formData.freight && !formData.duty && !formData.clearance) {
      newErrors.costs = 'At least one cost field is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateTotal = (data = formData) => {
    const costs = [
      parseFloat(data.freight || 0),
      parseFloat(data.duty || 0),
      parseFloat(data.clearance || 0),
      parseFloat(data.insurance || 0),
      parseFloat(data.storage || 0),
      parseFloat(data.handling || 0),
      parseFloat(data.otherCharges || 0)
    ];
    return costs.reduce((sum, cost) => sum + cost, 0);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const total = calculateTotal();
    const newEntry = {
      id: editingId || Date.now(),
      ...formData,
      total: total.toFixed(2),
      totalUSD: (total * parseFloat(formData.exchangeRate)).toFixed(2),
      createdAt: editingId ? entries.find(e => e.id === editingId)?.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let updatedEntries;
    if (editingId) {
      updatedEntries = entries.map(entry => 
        entry.id === editingId ? newEntry : entry
      );
      setEditingId(null);
    } else {
      updatedEntries = [...entries, newEntry];
    }

    setEntries(updatedEntries);
    localStorage.setItem('importCostEntries', JSON.stringify(updatedEntries));
    
    // Reset form
    setFormData({
      month: '',
      year: new Date().getFullYear(),
      supplier: '',
      invoiceNumber: '',
      currency: 'USD',
      exchangeRate: 1,
      freight: '',
      duty: '',
      clearance: '',
      insurance: '',
      storage: '',
      handling: '',
      otherCharges: '',
      description: '',
      category: '',
      weight: '',
      quantity: ''
    });
    setErrors({});
  };

  const handleEdit = (entry) => {
    setFormData(entry);
    setEditingId(entry.id);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      const updatedEntries = entries.filter(entry => entry.id !== id);
      setEntries(updatedEntries);
      localStorage.setItem('importCostEntries', JSON.stringify(updatedEntries));
    }
  };

  const filteredEntries = entries.filter(entry =>
    entry.supplier.toLowerCase().includes(filter.toLowerCase()) ||
    entry.invoiceNumber.toLowerCase().includes(filter.toLowerCase()) ||
    entry.category.toLowerCase().includes(filter.toLowerCase())
  );

  const totalCosts = entries.reduce((sum, entry) => sum + parseFloat(entry.totalUSD), 0);
  const avgCost = entries.length > 0 ? totalCosts / entries.length : 0;

  const exportToCSV = () => {
    const headers = ['Month', 'Year', 'Supplier', 'Invoice', 'Category', 'Currency', 'Freight', 'Duty', 'Clearance', 'Insurance', 'Storage', 'Handling', 'Other', 'Total', 'Total USD'];
    const csvContent = [
      headers.join(','),
      ...entries.map(entry => [
        entry.month, entry.year, entry.supplier, entry.invoiceNumber, entry.category,
        entry.currency, entry.freight, entry.duty, entry.clearance, entry.insurance,
        entry.storage, entry.handling, entry.otherCharges, entry.total, entry.totalUSD
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'import_costs.csv';
    a.click();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-lg mb-6">
        <div className="bg-gradient-to-r from-blue-950 to-blue-950 text-white p-6 rounded-t-lg">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Package className="w-6 h-6" />
            Advanced Import Cost Management
          </h1>
          <p className="text-blue-100 mt-2"> Add and manage all your import-related expenses</p>
        </div>
      </div>

        <div className="p-6">
          <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Basic Information</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Month *</label>
                  <select
                    name="month"
                    value={formData.month}
                    onChange={handleChange}
                    className={`w-full border rounded-md px-3 py-2 ${errors.month ? 'border-red-500' : 'border-gray-300'}`}
                  >
                    <option value="">Select Month</option>
                    {months.map(month => (
                      <option key={month} value={month}>{month}</option>
                    ))}
                  </select>
                  {errors.month && <p className="text-red-500 text-xs mt-1">{errors.month}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                  <input
                    type="number"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    min="2020"
                    max="2030"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier *</label>
                <input
                  type="text"
                  name="supplier"
                  value={formData.supplier}
                  onChange={handleChange}
                  className={`w-full border rounded-md px-3 py-2 ${errors.supplier ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Supplier name"
                />
                {errors.supplier && <p className="text-red-500 text-xs mt-1">{errors.supplier}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number *</label>
                <input
                  type="text"
                  name="invoiceNumber"
                  value={formData.invoiceNumber}
                  onChange={handleChange}
                  className={`w-full border rounded-md px-3 py-2 ${errors.invoiceNumber ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="INV-001"
                />
                {errors.invoiceNumber && <p className="text-red-500 text-xs mt-1">{errors.invoiceNumber}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
           

            {/* Currency & Exchange */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Currency & Details</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    {currencies.map(curr => (
                      <option key={curr} value={curr}>{curr}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Exchange Rate</label>
                  <input
                    type="number"
                    name="exchangeRate"
                    value={formData.exchangeRate}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    step="0.01"
                    min="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    step="0.01"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  rows="3"
                  placeholder="Brief description of goods"
                />
              </div>
            </div>

            {/* Cost Breakdown */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Cost Breakdown</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                  <Truck className="w-4 h-4" />
                  Freight Cost
                </label>
                <input
                  type="number"
                  name="freight"
                  value={formData.freight}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Custom Duty
                </label>
                <input
                  type="number"
                  name="duty"
                  value={formData.duty}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Clearance Charges</label>
                <input
                  type="number"
                  name="clearance"
                  value={formData.clearance}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Insurance</label>
                <input
                  type="number"
                  name="insurance"
                  value={formData.insurance}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Storage Charges</label>
                <input
                  type="number"
                  name="storage"
                  value={formData.storage}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Handling Charges</label>
                <input
                  type="number"
                  name="handling"
                  value={formData.handling}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Other Charges</label>
                <input
                  type="number"
                  name="otherCharges"
                  value={formData.otherCharges}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          {errors.costs && <p className="text-red-500 text-sm mt-4">{errors.costs}</p>}

          {/* Total Display */}
          <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-green-600" />
                <span className="text-lg font-semibold text-gray-800">Total Cost:</span>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">
                  {formData.currency} {calculateTotal().toFixed(2)}
                </div>
                {formData.currency !== 'USD' && (
                  <div className="text-sm text-gray-600">
                    USD {(calculateTotal() * parseFloat(formData.exchangeRate)).toFixed(2)}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-6 flex gap-4">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-gray-400 to-gray-700 text-white px-6 py-3 rounded-lg hover:from-gray-950 hover:to-gray-800 transition-all duration-200 flex items-center justify-center gap-2 font-semibold"
            >
              <Plus className="w-5 h-5" />
              {editingId ? 'Update Entry' : 'Add Entry'}
            </button>
            
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormData({
                    month: '',
                    year: new Date().getFullYear(),
                    supplier: '',
                    invoiceNumber: '',
                    currency: 'USD',
                    exchangeRate: 1,
                    freight: '',
                    duty: '',
                    clearance: '',
                    insurance: '',
                    storage: '',
                    handling: '',
                    otherCharges: '',
                    description: '',
                    category: '',
                    weight: '',
                    quantity: ''
                  });
                }}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Summary Statistics */}
      {entries.length > 0 && (
        <div className="bg-white shadow-lg rounded-lg mb-6 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">Summary Statistics</h2>
            <button
              onClick={() => setShowSummary(!showSummary)}
              className="text-blue-600 hover:text-blue-800"
            >
              {showSummary ? 'Hide' : 'Show'} Details
            </button>
          </div>
          
          {showSummary && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{entries.length}</div>
                <div className="text-sm text-gray-600">Total Entries</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600">${totalCosts.toFixed(2)}</div>
                <div className="text-sm text-gray-600">Total Cost (USD)</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">${avgCost.toFixed(2)}</div>
                <div className="text-sm text-gray-600">Average Cost</div>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {[...new Set(entries.map(e => e.supplier))].length}
                </div>
                <div className="text-sm text-gray-600">Unique Suppliers</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Entries Table */}
      {entries.length > 0 && (
        <div className="bg-white shadow-lg rounded-lg">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-800">Import Cost Entries</h2>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search entries..."
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <button
                  onClick={exportToCSV}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export CSV
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <Link to="/Dashboard" className="bg-gray-500 text-white px-5 py-2 rounded-md w-20 hover:bg-gray-700">
                     Back
                          </Link>
              <tbody className="divide-y divide-gray-200">
                {filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {entry.month} {entry.year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {entry.supplier}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {entry.invoiceNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {entry.category || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                      {entry.currency} {entry.total}
                      {entry.currency !== 'USD' && (
                        <div className="text-xs text-gray-500">USD {entry.totalUSD}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(entry)}
                          className="text-gray-800 hover:text-blue-800"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};



export default ImportCostForm;