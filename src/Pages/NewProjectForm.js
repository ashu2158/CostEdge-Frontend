import React, { useState, useEffect } from 'react';

const MilestoneSubmissionForm = () => {
  const [formData, setFormData] = useState({
    projectID: '',
    projectName: '',
    projectQuantity: '',
    milestone: '',
    milestoneType: '',
    department: '',
    planned: '',
    actual: '',
    date: '',
    expectedCompletionDate: '',
    reason: '',
    category: '',
    currency: 'INR',
    status: 'Pending',
    supplierName: '',
    partNumber: '',
    approvedBy: '',
    remarks: '',
    documentsLinks: '',
    lastUpdatedBy: '',
    // --- NEW COST REDUCTION FIELDS ---
    currentPercent: '',
    targetPercent: '',
    estimatedSavings: '',
    costReductionStatus: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [variance, setVariance] = useState(0);

  // Dropdown options
  const milestoneTypes = ['Design', 'Production', 'Procurement', 'Testing', 'Quality Control', 'Delivery'];
  const departments = ['R&D', 'Quality', 'Supply Chain', 'Manufacturing', 'Engineering', 'Finance'];
  const currencies = ['INR', 'USD', 'EUR', 'GBP', 'JPY'];
  const statusOptions = ['PENDING'];
  const categories = ['Tooling', 'Testing', 'Fixtures', 'Materials', 'Labor', 'Equipment', 'Other'];
  // --- NEW DROPDOWN OPTIONS ---
  const costReductionStatusOptions = ['Not Started', 'In Progress', 'Achieved', 'On Hold', 'Cancelled'];

  // Auto-calculate variance
  useEffect(() => {
    const planned = parseFloat(formData.planned) || 0;
    const actual = parseFloat(formData.actual) || 0;
    setVariance(actual - planned);
  }, [formData.planned, formData.actual]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error for a field when the user starts typing in it
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // --- Validation for required fields ---
    if (!formData.projectID || isNaN(formData.projectID) || parseInt(formData.projectID) <= 0) {
      newErrors.projectID = 'Valid Project ID required';
    }
    if (!formData.projectName.trim()) newErrors.projectName = 'Project name required';
    if (!formData.projectQuantity || isNaN(formData.projectQuantity) || parseInt(formData.projectQuantity) <= 0) {
       newErrors.projectQuantity = 'Valid Project Quantity required';
    }
    if (!formData.milestone.trim()) newErrors.milestone = 'Milestone name required';
    if (!formData.milestoneType) newErrors.milestoneType = 'Milestone type required';
    if (!formData.department) newErrors.department = 'Department required';
    if (!formData.category) newErrors.category = 'Category required';
    if (!formData.planned || parseFloat(formData.planned) <= 0) newErrors.planned = 'Valid planned cost required';
    if (!formData.actual || parseFloat(formData.actual) <= 0) newErrors.actual = 'Valid actual cost required';
    if (!formData.date) newErrors.date = 'Milestone date required';
    if (!formData.expectedCompletionDate) newErrors.expectedCompletionDate = 'Expected completion date required';
    if (!formData.reason.trim()) newErrors.reason = 'Reason required';

    setErrors(newErrors);
    // The form is valid if the newErrors object has no keys
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Stop submission if validation fails
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitError('');
    
    try {
      // Construct the payload with data to be sent to the server
      const payload = {
        projectID: parseInt(formData.projectID),
        projectName: formData.projectName.trim(),
        projectQuantity: parseInt(formData.projectQuantity),
        milestone: formData.milestone.trim(),
        milestoneType: formData.milestoneType,
        department: formData.department,
        planned: parseFloat(formData.planned),
        actual: parseFloat(formData.actual),
        date: formData.date,
        expectedCompletionDate: formData.expectedCompletionDate,
        reason: formData.reason.trim(),
        category: formData.category,
        currency: formData.currency,
        status: formData.status,
        // Conditionally add optional fields to the payload only if they have a value
        ...(formData.supplierName.trim() && { supplierName: formData.supplierName.trim() }),
        ...(formData.partNumber.trim() && { partNumber: formData.partNumber.trim() }),
        ...(formData.approvedBy.trim() && { approvedBy: formData.approvedBy.trim() }),
        ...(formData.remarks.trim() && { remarks: formData.remarks.trim() }),
        ...(formData.documentsLinks.trim() && { documentsLinks: formData.documentsLinks.trim() }),
        ...(formData.lastUpdatedBy.trim() && { lastUpdatedBy: formData.lastUpdatedBy.trim() }),
        // --- NEW: Add cost reduction fields to payload (if they have values) ---
        ...(formData.currentPercent && { currentPercent: parseFloat(formData.currentPercent) }),
        ...(formData.targetPercent && { targetPercent: parseFloat(formData.targetPercent) }),
        ...(formData.estimatedSavings && { estimatedSavings: parseFloat(formData.estimatedSavings) }),
        ...(formData.costReductionStatus && { costReductionStatus: formData.costReductionStatus }),
      };
      console.log('Submitting payload:', payload);

      // Retrieve token from localStorage (or your preferred method)
      const token = localStorage.getItem('token');

      // API call to post the milestone data
      const response = await fetch('http://localhost:8080/api/milestones', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
        body: JSON.stringify(payload)
      });

      console.log('Response status:', response.status);

      // Handle non-successful responses
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}`;
        try {
          const errorData = await response.text();
          console.error('Error response:', errorData);
          errorMessage += ': ' + errorData;
        } catch (e) {
          console.error('Could not parse error response');
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('Success response:', result);
      
      // On successful submission
      setSubmitSuccess(true);
      resetForm();
      // Hide success message after 5 seconds
      setTimeout(() => setSubmitSuccess(false), 5000);

    } catch (error) {
      console.error('Submission error:', error);
      setSubmitError(`Submission failed: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resets the form to its initial state
  const resetForm = () => {
    setFormData({
      projectID: '', projectName: '', projectQuantity: '', milestone: '', milestoneType: '', 
      department: '', planned: '', actual: '', date: '', expectedCompletionDate: '', 
      reason: '', category: '', currency: 'INR', status: 'Pending', 
      supplierName: '', partNumber: '', approvedBy: '', remarks: '', documentsLinks: '', 
      lastUpdatedBy: '', currentPercent: '', targetPercent: '', estimatedSavings: '', 
      costReductionStatus: ''
    });
    setErrors({});
    setSubmitError('');
    setSubmitSuccess(false);
  };

  // Helper function to format numbers as currency strings
  const formatCurrency = (value) => {
    if (!value) return `${formData.currency} 0`;
    return `${formData.currency} ${parseFloat(value).toLocaleString()}`;
  };

  // Helper function to determine the color for the variance display
  const getVarianceColor = () => {
    if (variance === 0) return 'text-gray-600';
    return variance > 0 ? 'text-red-600' : 'text-green-600';
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
          Project Milestone Cost Submission
        </h1>
        
        {/* Success and Error message banners */}
        {submitSuccess && (
          <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-400 text-green-700 rounded-lg">
            ✅ Milestone submitted successfully!
          </div>
        )}

        {submitError && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-400 text-red-700 rounded-lg">
            ❌ {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Project Information Section */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-blue-800 mb-4">Project Information</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project ID *
                </label>
                <input
                  type="number"
                  name="projectID"
                  value={formData.projectID}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                    errors.projectID ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="Enter project ID"
                />
                {errors.projectID && <p className="mt-1 text-sm text-red-600">{errors.projectID}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Name *
                </label>
                <input
                  type="text"
                  name="projectName"
                  value={formData.projectName}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                    errors.projectName ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="Enter project name"
                />
                {errors.projectName && <p className="mt-1 text-sm text-red-600">{errors.projectName}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Quantity *
                </label>
                <input
                  type="number"
                  name="projectQuantity"
                  value={formData.projectQuantity}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                    errors.projectQuantity ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="Enter quantity"
                  min="1"
                />
                {errors.projectQuantity && <p className="mt-1 text-sm text-red-600">{errors.projectQuantity}</p>}
              </div>
            </div>
          </div>

          {/* Milestone Details Section */}
          <div className="bg-purple-50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-purple-800 mb-4">Milestone Details</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Milestone *</label>
                <input
                  type="text"
                  name="milestone"
                  value={formData.milestone}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                    errors.milestone ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="Milestone name"
                />
                {errors.milestone && <p className="mt-1 text-sm text-red-600">{errors.milestone}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                <select
                  name="milestoneType"
                  value={formData.milestoneType}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                    errors.milestoneType ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select type</option>
                  {milestoneTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.milestoneType && <p className="mt-1 text-sm text-red-600">{errors.milestoneType}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                    errors.category ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Department *</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                    errors.department ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select department</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                {errors.department && <p className="mt-1 text-sm text-red-600">{errors.department}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                >
                  {statusOptions.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
          {/* Cost Information Section */}
          <div className="bg-green-50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-green-800 mb-4">Cost Information</h2>
            <div className="grid md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Currency *</label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                >
                  {currencies.map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Planned Cost *</label>
                <input
                  type="number"
                  name="planned"
                  value={formData.planned}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0.01"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                    errors.planned ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
                {errors.planned && <p className="mt-1 text-sm text-red-600">{errors.planned}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Actual Cost *</label>
                <input
                  type="number"
                  name="actual"
                  value={formData.actual}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0.01"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                    errors.actual ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
                {errors.actual && <p className="mt-1 text-sm text-red-600">{errors.actual}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Variance</label>
                <div className={`w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded-lg font-medium text-lg ${getVarianceColor()}`}>
                  {formData.currency} {Math.abs(variance).toLocaleString()} 
                  {variance !== 0 && (variance > 0 ? ' ↑' : ' ↓')}
                </div>
              </div>
            </div>

            {(formData.planned || formData.actual) && (
              <div className="mt-6 bg-white p-4 rounded-lg border border-green-200">
                <div className="flex justify-between items-center text-sm">
                  <span>Planned: <strong>{formatCurrency(formData.planned)}</strong></span>
                  <span>Actual: <strong>{formatCurrency(formData.actual)}</strong></span>
                  <span className={`font-bold ${getVarianceColor()}`}>
                    Variance: {formData.currency} {Math.abs(variance).toLocaleString()}
                    {variance > 0 ? ' (Over Budget)' : variance < 0 ? ' (Under Budget)' : ' (On Budget)'}
                  </span>
                </div>
              </div>
            )}
          </div>
          
          {/* --- COST REDUCTION SECTION --- */}
          <div className="bg-yellow-50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-yellow-800 mb-4">Cost Reduction (Optional)</h2>
            <div className="grid md:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current %</label>
                  <input
                    type="number"
                    name="currentPercent"
                    value={formData.currentPercent}
                    onChange={handleInputChange}
                    step="0.01"
                    placeholder="e.g., 5.5"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Target %</label>
                  <input
                    type="number"
                    name="targetPercent"
                    value={formData.targetPercent}
                    onChange={handleInputChange}
                    step="0.01"
                    placeholder="e.g., 2.0"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Savings</label>
                  <input
                    type="number"
                    name="estimatedSavings"
                    value={formData.estimatedSavings}
                    onChange={handleInputChange}
                    step="0.01"
                    placeholder="Enter amount"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  />
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    name="costReductionStatus"
                    value={formData.costReductionStatus}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  >
                    <option value="">Select Status</option>
                    {costReductionStatusOptions.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
            </div>
          </div>
          {/* --- END SECTION --- */}


          {/* Timeline Section */}
          <div className="bg-orange-50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-orange-800 mb-4">Timeline</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Milestone Date *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors ${
                    errors.date ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expected Completion *</label>
                <input
                  type="date"
                  name="expectedCompletionDate"
                  value={formData.expectedCompletionDate}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors ${
                    errors.expectedCompletionDate ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {errors.expectedCompletionDate && <p className="mt-1 text-sm text-red-600">{errors.expectedCompletionDate}</p>}
              </div>
            </div>
          </div>

          {/* Additional Information Section */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Additional Information</h2>
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <input
                type="text"
                name="supplierName"
                value={formData.supplierName}
                onChange={handleInputChange}
                placeholder="Supplier Name (Optional)"
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors"
              />
              <input
                type="text"
                name="partNumber"
                value={formData.partNumber}
                onChange={handleInputChange}
                placeholder="Part Number (Optional)"
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors"
              />
              <input
                type="text"
                name="approvedBy"
                value={formData.approvedBy}
                onChange={handleInputChange}
                placeholder="Approved By (Optional)"
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors"
              />
              <input
                type="text"
                name="lastUpdatedBy"
                value={formData.lastUpdatedBy}
                onChange={handleInputChange}
                placeholder="Last Updated By (Optional)"
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors"
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Reason *</label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  rows={3}
                  maxLength={1000}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors resize-none ${
                    errors.reason ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="Explain the reason for cost variance or milestone completion"
                />
                <div className="flex justify-between mt-1">
                  {errors.reason && <p className="text-sm text-red-600">{errors.reason}</p>}
                  <p className="text-sm text-gray-500 ml-auto">{formData.reason.length}/1000</p>
                </div>
              </div>

              <textarea
                name="remarks"
                value={formData.remarks}
                onChange={handleInputChange}
                rows={2}
                maxLength={1000}
                placeholder="Additional Remarks (Optional)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors resize-none"
              />

              <input
                type="url"
                name="documentsLinks"
                value={formData.documentsLinks}
                onChange={handleInputChange}
                placeholder="Documents Links (Optional)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Milestone'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MilestoneSubmissionForm;
