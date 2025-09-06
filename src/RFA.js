import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, AlertTriangle, FileText, User, Calendar, DollarSign, Package } from 'lucide-react';

const RFAPage = () => {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [filter, setFilter] = useState('PENDING');
  const [error, setError] = useState(null);
  const [managerRemarks, setManagerRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');



  useEffect(() => {
    fetchMilestones();
  }, []);

  const fetchMilestones = async () => {
    try {
      setLoading(true);
      setError(null);

// Try to fetch from API
// TODO: Replace 'id' and 'status' with actual values or get them from context/props if needed
const response = await fetch(`http://localhost:8080/api/milestones`, {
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
      setMilestones(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('API Error:', err);
      // Fallback to mock data if API fails
      // setMilestones(mockData);
      // setError(`API connection failed: ${err.message}. Using sample data.`);
    } finally {
      setLoading(false);
    }
  };

  const handleApprovalAction = async (milestoneId, action) => {
    try {
      setActionLoading(true);
      setError(null);

      // Validate rejection reason if rejecting
      if (action === 'Rejected' && !rejectionReason.trim()) {
        setError('Rejection reason is required when rejecting a milestone');
        setActionLoading(false);
        return;
      }

      const requestBody = {
        approvalStatus: action,
        remarks: managerRemarks.trim(),
        rejectionReason: action === 'Rejected' ? rejectionReason.trim() : null,
        approvedBy: 'current_manager', // Replace with actual user from auth
        approvedAt: new Date().toISOString()
      };

      console.log('Sending approval request:', requestBody);

      const response = await fetch(`http://localhost:8080/api/milestones/${milestoneId}/approval`, {
        method: 'PUT',
       headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`
  },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorData}`);
      }

      const updatedMilestone = await response.json();
      console.log('Updated milestone:', updatedMilestone);

      // Update local state
      setMilestones(prev => prev.map(milestone =>
        milestone.id === milestoneId
          ? { 
              ...milestone, 
              approvalStatus: action, 
              remarks: managerRemarks.trim(),
              rejectionReason: action === 'Rejected' ? rejectionReason.trim() : null,
              approvedBy: 'current_manager',
              updatedAt: new Date().toISOString()
            }
          : milestone
      ));

      // Reset form and close modal
      setSelectedMilestone(null);
      setManagerRemarks('');
      setRejectionReason('');
      setError(null);

      // Show success message
      alert(`Milestone ${action.toLowerCase()} successfully!`);

    } catch (err) {
      console.error('Approval API Error:', err);
      setError(`Failed to ${action.toLowerCase()} milestone: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'text-yellow-600 bg-yellow-50';
      case 'Approved': return 'text-green-600 bg-green-50';
      case 'Rejected': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'Approved': return <CheckCircle className="w-4 h-4" />;
      case 'Rejected': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const filteredMilestones = milestones.filter(m =>
    filter === 'ALL' ? true : m.approvalStatus === filter
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading RFA requests...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">Request for Approval (RFA)</h1>
              <p className="mt-1 text-sm text-gray-500">Review and approve project milestone requests</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex bg-gray-100 rounded-lg p-1">
                {['ALL', 'Pending', 'Approved', 'Rejected'].map((status) => (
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
                onClick={fetchMilestones}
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-gray-900">{milestones.length}</div>
            <div className="text-sm text-gray-500">Total Requests</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-yellow-600">
              {milestones.filter(m => m.approvalStatus === 'Pending').length}
            </div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-green-600">
              {milestones.filter(m => m.approvalStatus === 'Approved').length}
            </div>
            <div className="text-sm text-gray-500">Approved</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-red-600">
              {milestones.filter(m => m.approvalStatus === 'Rejected').length}
            </div>
            <div className="text-sm text-gray-500">Rejected</div>
          </div>
        </div>

        {/* Milestones Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredMilestones.map((milestone) => (
            <div key={milestone.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
              <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{milestone.projectName}</h3>
                    <p className="text-sm text-gray-500">ID: {milestone.projectID}</p>
                  </div>
                  <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(milestone.approvalStatus)}`}>
                    {getStatusIcon(milestone.approvalStatus)}
                    <span className="ml-1">{milestone.approvalStatus}</span>
                  </div>
                </div>

                {/* Milestone Info */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center">
                    <Package className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-600">{milestone.milestone} - {milestone.milestoneType}</span>
                  </div>
                  <div className="flex items-center">
                    <User className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-600">{milestone.department}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-600">{new Date(milestone.expectedCompletionDate).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Financial Info */}
                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-500">Planned:</span>
                      <div className="font-medium">{formatCurrency(milestone.planned)}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Actual:</span>
                      <div className="font-medium">{formatCurrency(milestone.actual)}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Variance:</span>
                      <div className={`font-medium ${milestone.variance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {milestone.variance > 0 ? '+' : ''}{formatCurrency(milestone.variance)}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-500">Quantity:</span>
                      <div className="font-medium">{milestone.projectQuantity}</div>
                    </div>
                  </div>
                 
                  {milestone.overBudget && (
                    <div className="mt-2 flex items-center text-xs text-red-600">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Over Budget
                    </div>
                  )}
                </div>

                {/* Reason */}
                <div className="mb-4">
                  <span className="text-xs text-gray-500 uppercase tracking-wide">Reason</span>
                  <p className="text-sm text-gray-800 mt-1">{milestone.reason}</p>
                </div>

                {/* Actions */}
                {milestone.approvalStatus === 'Pending' && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setSelectedMilestone(milestone);
                        setManagerRemarks('');
                        setRejectionReason('');
                      }}
                      className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      Review
                    </button>
                  </div>
                )}

                {milestone.approvalStatus !== 'Pending' && (
                  <div className="text-xs text-gray-500">
                    {milestone.approvalStatus} by {milestone.approvedBy}
                    {milestone.remarks && (
                      <div className="mt-1 text-gray-600">
                        Remarks: {milestone.remarks}
                      </div>
                    )}
                    {milestone.rejectionReason && (
                      <div className="mt-1 text-red-600">
                        Reason: {milestone.rejectionReason}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredMilestones.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No requests found</h3>
            <p className="mt-1 text-sm text-gray-500">No milestones match the current filter.</p>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedMilestone && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Review Request</h3>
              <p className="text-sm text-gray-500">{selectedMilestone.projectName} - {selectedMilestone.milestone}</p>
            </div>
           
            <div className="px-6 py-4 space-y-4">
              {/* Project Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Project ID</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedMilestone.projectID}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Department</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedMilestone.department}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Supplier</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedMilestone.supplierName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Part Number</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedMilestone.partNumber}</p>
                </div>
              </div>

              {/* Financial Details */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Financial Details</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Planned Cost:</span>
                    <div className="font-medium">{formatCurrency(selectedMilestone.planned)}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Actual Cost:</span>
                    <div className="font-medium">{formatCurrency(selectedMilestone.actual)}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Variance:</span>
                    <div className={`font-medium ${selectedMilestone.variance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {selectedMilestone.variance > 0 ? '+' : ''}{formatCurrency(selectedMilestone.variance)}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500">Unit Planned:</span>
                    <div className="font-medium">{formatCurrency(selectedMilestone.unitPlannedCost)}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Unit Actual:</span>
                    <div className="font-medium">{formatCurrency(selectedMilestone.unitActualCost)}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Quantity:</span>
                    <div className="font-medium">{selectedMilestone.projectQuantity}</div>
                  </div>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Reason for Request</label>
                <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{selectedMilestone.reason}</p>
              </div>

              {/* Manager Remarks */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Manager Remarks (Optional)</label>
                <textarea
                  value={managerRemarks}
                  onChange={(e) => setManagerRemarks(e.target.value)}
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Add your remarks here..."
                />
              </div>

              {/* Rejection Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Rejection Reason
                  <span className="text-red-500">*</span>
                  <span className="text-xs text-gray-500 font-normal"> (Required if rejecting)</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  placeholder="Please provide a detailed reason for rejection..."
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
                  setSelectedMilestone(null);
                  setManagerRemarks('');
                  setRejectionReason('');
                  setError(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                onClick={() => handleApprovalAction(selectedMilestone.id, 'Rejected')}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
                disabled={actionLoading}
              >
                {actionLoading ? 'Processing...' : 'Reject'}
              </button>
              <button
                onClick={() => handleApprovalAction(selectedMilestone.id, 'Approved')}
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

export default RFAPage;