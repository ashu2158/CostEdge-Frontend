import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, AlertTriangle, FileText, User, Calendar, DollarSign, Package, Wrench } from 'lucide-react';

const BOMChangesRFAPage = () => {
  const [bomChanges, setBomChanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBomChange, setSelectedBomChange] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [filter, setFilter] = useState('PENDING');
  const [error, setError] = useState(null);
  const [managerRemarks, setManagerRemarks] = useState('');

  useEffect(() => {
    fetchBomChanges();
  }, []);

  const fetchBomChanges = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`http://localhost:8080/api/bom-changes/all`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setBomChanges(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('API Error:', err);
      setError(`API connection failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (bomChangeId, newStatus) => {
    try {
      setActionLoading(true);
      setError(null);

      const bomChangeToUpdate = bomChanges.find(bc => bc.id === bomChangeId);
      const updatedBomChange = {
        ...bomChangeToUpdate,
        status: newStatus,
        remarks: managerRemarks.trim() || bomChangeToUpdate.remarks
      };

      const response = await fetch(`http://localhost:8080/api/bom-changes/${bomChangeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify(updatedBomChange),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorData}`);
      }

      const result = await response.json();

      // Update local state
      setBomChanges(prev => prev.map(bomChange =>
        bomChange.id === bomChangeId ? result : bomChange
      ));

      // Reset form and close modal
      setSelectedBomChange(null);
      setManagerRemarks('');
      setError(null);

      alert(`BOM change ${newStatus.toLowerCase()} successfully!`);
    } catch (err) {
      console.error('Update API Error:', err);
      setError(`Failed to update BOM change: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING': return 'text-yellow-600 bg-yellow-50';
      case 'APPROVED': return 'text-green-600 bg-green-50';
      case 'REJECTED': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING': return <Clock className="w-4 h-4" />;
      case 'APPROVED': return <CheckCircle className="w-4 h-4" />;
      case 'REJECTED': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getChangeTypeColor = (changeType) => {
    switch (changeType?.toUpperCase()) {
      case 'NEW_PART': return 'text-blue-600 bg-blue-50';
      case 'REDUCTION': return 'text-green-600 bg-green-50';
      case 'ADDITION': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatCurrency = (amount, currency = 'INR') => {
    if (!amount) return '₹0.00';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatChangeType = (changeType) => {
    if (!changeType) return 'Unknown';
    return changeType.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const filteredBomChanges = bomChanges.filter(b =>
    filter === 'ALL' ? true : b.status?.toUpperCase() === filter.toUpperCase()
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading BOM change requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">BOM Changes - Request for Approval (RFA)</h1>
              <p className="mt-1 text-sm text-gray-500">Review and approve Bill of Materials change requests</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex bg-gray-100 rounded-lg p-1">
                {['ALL', 'PENDING', 'APPROVED', 'REJECTED',].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      filter === status
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
              <button
                onClick={fetchBomChanges}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <AlertTriangle className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-gray-900">{bomChanges.length}</div>
            <div className="text-sm text-gray-500">Total Requests</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-yellow-600">
              {bomChanges.filter(b => b.status === 'PENDING').length}
            </div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-green-600">
              {bomChanges.filter(b => b.status === 'APPROVED').length}
            </div>
            <div className="text-sm text-gray-500">Approved</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-red-600">
              {bomChanges.filter(b => b.status === 'REJECTED').length}
            </div>
            <div className="text-sm text-gray-500">Rejected</div>
          </div>
          
        </div>

        {/* BOM Changes Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredBomChanges.map((bomChange) => (
            <div key={bomChange.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
              <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{bomChange.partName}</h3>
                    <p className="text-sm text-gray-500">Part #: {bomChange.partNumber}</p>
                  </div>
                  <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(bomChange.status)}`}>
                    {getStatusIcon(bomChange.status)}
                    <span className="ml-1">{bomChange.status}</span>
                  </div>
                </div>

                {/* BOM Change Info */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center">
                    <Wrench className="w-4 h-4 text-gray-400 mr-2" />
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${getChangeTypeColor(bomChange.changeType)}`}>
                      {formatChangeType(bomChange.changeType)}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Package className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-600">Model: {bomChange.model}</span>
                  </div>
                  <div className="flex items-center">
                    <User className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-600">{bomChange.department}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-600">
                      Effective: {bomChange.effectiveDate ? new Date(bomChange.effectiveDate).toLocaleDateString() : 'Not specified'}
                    </span>
                  </div>
                </div>

                {/* Cost Impact */}
                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Cost Impact:</span>
                      <div className={`font-medium ${
                        bomChange.impact > 0 
                          ? 'text-red-600' 
                          : bomChange.impact < 0 
                            ? 'text-green-600' 
                            : 'text-gray-600'
                      }`}>
                        {bomChange.impact > 0 ? '+' : ''}
                        {formatCurrency(bomChange.impact)}
                      </div>
                    </div>
                    
                    {bomChange.impact > 0 && (
                      <div className="mt-2 flex items-center text-xs text-red-600">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        Cost Increase
                      </div>
                    )}
                  </div>
                </div>

                {/* Supplier Info */}
                <div className="mb-4">
                  <span className="text-xs text-gray-500 uppercase tracking-wide">Supplier</span>
                  <p className="text-sm text-gray-800 mt-1">{bomChange.supplier}</p>
                </div>

                {/* Remarks */}
                {bomChange.remarks && (
                  <div className="mb-4">
                    <span className="text-xs text-gray-500 uppercase tracking-wide">Remarks</span>
                    <p className="text-sm text-gray-800 mt-1">{bomChange.remarks}</p>
                  </div>
                )}

                {/* Actions */}
                {bomChange.status === 'PENDING' && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setSelectedBomChange(bomChange);
                        setManagerRemarks('');
                      }}
                      className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      Review
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredBomChanges.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No BOM change requests found</h3>
            <p className="mt-1 text-sm text-gray-500">No BOM changes match the current filter.</p>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedBomChange && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Review BOM Change Request</h3>
              <p className="text-sm text-gray-500">{selectedBomChange.partName} - {selectedBomChange.partNumber}</p>
            </div>
           
            <div className="px-6 py-4 space-y-4">
              {/* Part Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Part Number</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedBomChange.partNumber}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Model</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedBomChange.model}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Department</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedBomChange.department}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Change Type</label>
                  <span className={`inline-flex mt-1 px-2 py-1 rounded-full text-xs font-medium ${getChangeTypeColor(selectedBomChange.changeType)}`}>
                    {formatChangeType(selectedBomChange.changeType)}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Supplier</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedBomChange.supplier}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Effective Date</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedBomChange.effectiveDate ? new Date(selectedBomChange.effectiveDate).toLocaleDateString() : 'Not specified'}
                  </p>
                </div>
              </div>

              {/* Cost Impact */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Cost Impact Analysis</h4>
                <div className="text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Cost Impact:</span>
                    <div className={`font-medium ${
                      selectedBomChange.impact > 0 
                        ? 'text-red-600' 
                        : selectedBomChange.impact < 0 
                          ? 'text-green-600' 
                          : 'text-gray-600'
                    }`}>
                      {selectedBomChange.impact > 0 ? '+' : ''}
                      {formatCurrency(selectedBomChange.impact)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Original Remarks */}
              {selectedBomChange.remarks && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Original Remarks</label>
                  <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{selectedBomChange.remarks}</p>
                </div>
              )}

              {/* Manager Remarks */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Manager Remarks</label>
                <textarea
                  value={managerRemarks}
                  onChange={(e) => setManagerRemarks(e.target.value)}
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Add your remarks here..."
                />
              </div>

              {/* Error Display in Modal */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <div className="text-sm text-red-700">{error}</div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t flex justify-end space-x-3">
              <button
                onClick={() => {
                  setSelectedBomChange(null);
                  setManagerRemarks('');
                  setError(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                onClick={() => handleStatusUpdate(selectedBomChange.id, 'REJECTED')}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
                disabled={actionLoading}
              >
                {actionLoading ? 'Processing...' : 'Reject'}
              </button>
              <button
                onClick={() => handleStatusUpdate(selectedBomChange.id, 'APPROVED')}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                disabled={actionLoading}
              >
                {actionLoading ? 'Processing...' : 'Approve'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BOMChangesRFAPage;