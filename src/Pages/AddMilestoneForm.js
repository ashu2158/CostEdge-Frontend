import React, { useState } from 'react';
import { useParams } from 'react-router-dom';

const AddMilestoneForm = () => {
  const { projectId, projectName, projectQuantity } = useParams();
  const [formData, setFormData] = useState({
    projectID: projectId || '',
    projectName: projectName || '',
    // projectQuantity is NOT editable, so we don't update it from input
    projectQuantity: projectQuantity || '',

    // ...rest of your fields...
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
    lastUpdatedBy: ''
  });

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Dropdown options
  const milestoneTypes = ['Design', 'Production', 'Procurement', 'Testing', 'Quality Control', 'Delivery', 'Development', 'Assembly', 'Service', 'Deployment'];
  const departments = ['R&D', 'Quality', 'Supply Chain', 'Manufacturing', 'Engineering', 'Finance', 'IT', 'Operations'];
  const currencies = ['INR', 'USD', 'EUR', 'GBP', 'JPY'];
  const statusOptions = ['PENDING'];
  const categories = ['Tooling', 'Testing', 'Fixtures', 'Materials', 'Labor', 'Equipment', 'Hardware', 'Software', 'Service', 'Documentation', 'Other'];
  

  // Calculate variance automatically
  const calculateVariance = (planned, actual) => {
    const plannedNum = parseFloat(planned) || 0;
    const actualNum = parseFloat(actual) || 0;
    return actualNum - plannedNum;
  };

  const variance = calculateVariance(formData.planned, formData.actual);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // Prevent editing projectQuantity when it's passed via URL params
    if (name === "projectQuantity" && projectQuantity) return;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newFiles = files.map(file => ({
      id: Date.now() + Math.random(),
      file: file,
      name: file.name,
      size: file.size,
      type: file.type
    }));
    
    setUploadedFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const validateForm = () => {
    const newErrors = {};

    // Required fields validation
    if (!formData.projectID || isNaN(formData.projectID) || parseInt(formData.projectID) <= 0) {
      newErrors.projectID = 'Project ID is required and must be a positive number';
    }

    if (!formData.projectName.trim()) {
      newErrors.projectName = 'Project name is required';
    } else if (formData.projectName.length > 255) {
      newErrors.projectName = 'Project name must not exceed 255 characters';
    }

    if (!formData.projectQuantity || isNaN(formData.projectQuantity) || parseInt(formData.projectQuantity) <= 0) {
      newErrors.projectQuantity = 'Project quantity is required and must be a positive number';
    }

    if (!formData.milestone.trim()) {
      newErrors.milestone = 'Milestone name is required';
    } else if (formData.milestone.length > 255) {
      newErrors.milestone = 'Milestone name must not exceed 255 characters';
    }

    if (!formData.milestoneType) {
      newErrors.milestoneType = 'Milestone type is required';
    }

    if (!formData.department) {
      newErrors.department = 'Department is required';
    }

    if (!formData.planned || isNaN(formData.planned) || parseFloat(formData.planned) <= 0) {
      newErrors.planned = 'Planned cost is required and must be positive';
    }

    if (formData.actual && (isNaN(formData.actual) || parseFloat(formData.actual) < 0)) {
      newErrors.actual = 'Actual cost must be a positive number';
    }
    
    if (!formData.date) {
      newErrors.date = 'Milestone date is required';
    }

    if (!formData.expectedCompletionDate) {
      newErrors.expectedCompletionDate = 'Expected completion date is required';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.currency) {
      newErrors.currency = 'Currency is required';
    }

    // Validate optional text fields length
    if (formData.reason && formData.reason.length > 1000) {
      newErrors.reason = 'Reason must not exceed 1000 characters';
    }

    if (formData.remarks && formData.remarks.length > 1000) {
      newErrors.remarks = 'Remarks must not exceed 1000 characters';
    }

    if (formData.documentsLinks && formData.documentsLinks.length > 2000) {
      newErrors.documentsLinks = 'Documents links must not exceed 2000 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess(false);

    try {
      // Always use projectQuantity from useParams, not from formData
      const payload = {
        projectID: parseInt(formData.projectID),
        projectName: formData.projectName.trim(),
        projectQuantity: projectQuantity ? parseInt(projectQuantity) : parseInt(formData.projectQuantity), // Always from params if available
        milestone: formData.milestone.trim(),
        milestoneType: formData.milestoneType,
        department: formData.department,
        planned: parseFloat(formData.planned),
        actual: formData.actual ? parseFloat(formData.actual) : null,
        date: formData.date,
        expectedCompletionDate: formData.expectedCompletionDate,
        reason: formData.reason.trim() || null,
        category: formData.category,
        currency: formData.currency,
        status: formData.status,
        supplierName: formData.supplierName.trim() || null,
        partNumber: formData.partNumber.trim() || null,
        approvedBy: formData.approvedBy.trim() || null,
        remarks: formData.remarks.trim() || null,
        documentsLinks: formData.documentsLinks.trim() || null,
        lastUpdatedBy: formData.lastUpdatedBy.trim() || null
      };
      console.log('Submitting payload:', payload);

      // Retrieve token from localStorage (or your auth provider)
      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:8080/api/milestones', {
        method: 'POST',
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        body: JSON.stringify(payload)
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (!response.ok) {
        let errorMessage = `Server error: ${response.status}`;
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON, try to get text
          try {
            const errorText = await response.text();
            errorMessage = errorText || errorMessage;
          } catch (e2) {
            // Keep the default error message
          }
        }
        
        throw new Error(errorMessage);
      }

      // Try to parse response as JSON
      let result;
      try {
        result = await response.json();
      } catch (e) {
        // If response is not JSON, that's also success for some APIs
        result = { success: true };
      }
      
      console.log('Success result:', result);

      // Only set success if we reach this point
      setSubmitSuccess(true);
      
      // Reset form (except project info)
      setFormData({
        projectID: projectId || '',
        projectName: projectName || '',
        projectQuantity: projectQuantity || '',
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
        submittedBy: '',
        remarks: '',
        documentsLinks: '',
        lastUpdatedBy: ''
      });
      setUploadedFiles([]);
      setErrors({});

      // Reset success message after 5 seconds
      setTimeout(() => setSubmitSuccess(false), 5000);

    } catch (error) {
      console.error('Submission error:', error);
      
      // Set appropriate error message based on error type
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        setSubmitError('Unable to connect to server. Please check if the backend is running on port 8080.');
      } else if (error.message.includes('CORS')) {
        setSubmitError('CORS error: Please check your backend CORS configuration.');
      } else {
        setSubmitError(error.message || 'An unexpected error occurred. Please try again.');
      }
      
      // DO NOT set success to true here - this was the main issue!
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (value) => {
    if (!value) return `${formData.currency} 0`;
    return `${formData.currency} ${parseFloat(value).toLocaleString()}`;
  };

  const getVarianceDisplay = (variance) => {
    if (variance === 0) return `${formData.currency} 0`;
    const isOverBudget = variance > 0;
    return (
      <span className={isOverBudget ? 'text-red-600' : 'text-green-600'}>
        {formData.currency} {Math.abs(variance).toLocaleString()} {isOverBudget ? '↑' : '↓'}
      </span>
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Milestone</h2>
      
      {submitSuccess && (
        <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
          ✅ Milestone added successfully!
        </div>
      )}

      {submitError && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          ❌ Error: {submitError}
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer font-medium">Troubleshooting tips:</summary>
            <ul className="mt-2 ml-4 list-disc">
              <li>Make sure your backend server is running on port 8080</li>
              <li>Check that the API endpoint '/api/milestones' exists</li>
              <li>Verify CORS is properly configured on your backend</li>
              <li>Check the browser console for detailed error messages</li>
            </ul>
          </details>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          {/* Project Information Section */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Project Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Project ID */}
              <div>
                <label htmlFor="project-id" className="block text-sm font-medium text-gray-700 mb-2">
                  Project ID *
                </label>
                <input
                  type="number"
                  id="project-id"
                  name="projectID"
                  value={formData.projectID}
                  onChange={handleInputChange}
                  min="1"
                  readOnly={!!projectId}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    projectId ? 'bg-gray-100 text-gray-600 cursor-not-allowed' : ''
                  } ${errors.projectID ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Enter project ID"
                />
                {errors.projectID && <p className="mt-1 text-sm text-red-600">{errors.projectID}</p>}
              </div>

              {/* Project Name */}
              <div>
                <label htmlFor="project-name" className="block text-sm font-medium text-gray-700 mb-2">
                  Project Name *
                </label>
                <input
                  type="text"
                  id="project-name"
                  name="projectName"
                  value={formData.projectName}
                  onChange={handleInputChange}
                  maxLength={255}
                  readOnly={!!projectName}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    projectName ? 'bg-gray-100 text-gray-600 cursor-not-allowed' : ''
                  } ${errors.projectName ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Enter project name"
                />
                {errors.projectName && <p className="mt-1 text-sm text-red-600">{errors.projectName}</p>}
              </div>

              {/* Project Quantity */}
              <div>
                <label htmlFor="project-quantity" className="block text-sm font-medium text-gray-700 mb-2">
                  Project Quantity *
                </label>
                <input
                  type="number"
                  id="project-quantity"
                  name="projectQuantity"
                  value={formData.projectQuantity}
                  onChange={handleInputChange}
                  min="255"
                  readOnly={!!projectQuantity}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    projectQuantity ? 'bg-gray-100 text-gray-600 cursor-not-allowed' : ''
                  } ${errors.projectQuantity ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Enter project quantity"
                />
                {errors.projectQuantity && <p className="mt-1 text-sm text-red-600">{errors.projectQuantity}</p>}
              </div>
            </div>
          </div>

          {/* Milestone Information Section */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Milestone Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Milestone Name */}
              <div>
                <label htmlFor="milestone" className="block text-sm font-medium text-gray-700 mb-2">
                  Milestone Name *
                </label>
                <input
                  type="text"
                  id="milestone"
                  name="milestone"
                  value={formData.milestone}
                  onChange={handleInputChange}
                  maxLength={255}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.milestone ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Port Assembly, Software Updates"
                />
                {errors.milestone && <p className="mt-1 text-sm text-red-600">{errors.milestone}</p>}
              </div>

              {/* Milestone Type */}
              <div>
                <label htmlFor="milestone-type" className="block text-sm font-medium text-gray-700 mb-2">
                  Milestone Type *
                </label>
                <select
                  id="milestone-type"
                  name="milestoneType"
                  value={formData.milestoneType}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.milestoneType ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select milestone type</option>
                  {milestoneTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.milestoneType && <p className="mt-1 text-sm text-red-600">{errors.milestoneType}</p>}
              </div>

              {/* Department */}
              <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-2">
                  Department *
                </label>
                <select
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.department ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select department</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                {errors.department && <p className="mt-1 text-sm text-red-600">{errors.department}</p>}
              </div>

              {/* Category */}
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.category ? 'border-red-500' : 'border-gray-300'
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
          </div>

          {/* Dates Section */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Timeline</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Milestone Date */}
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                  Milestone Date *
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.date ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
              </div>

              {/* Expected Completion Date */}
              <div>
                <label htmlFor="expected-completion-date" className="block text-sm font-medium text-gray-700 mb-2">
                  Expected Completion Date *
                </label>
                <input
                  type="date"
                  id="expected-completion-date"
                  name="expectedCompletionDate"
                  value={formData.expectedCompletionDate}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.expectedCompletionDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.expectedCompletionDate && <p className="mt-1 text-sm text-red-600">{errors.expectedCompletionDate}</p>}
              </div>

              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {statusOptions.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Cost Information Section */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Cost Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Currency */}
              <div>
                <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-2">
                  Currency *
                </label>
                <select
                  id="currency"
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.currency ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  {currencies.map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
                {errors.currency && <p className="mt-1 text-sm text-red-600">{errors.currency}</p>}
              </div>

              {/* Planned Cost */}
              <div>
                <label htmlFor="planned" className="block text-sm font-medium text-gray-700 mb-2">
                  Planned Cost *
                </label>
                <input
                  type="number"
                  id="planned"
                  name="planned"
                  value={formData.planned}
                  onChange={handleInputChange}
                  min="0.01"
                  step="0.01"
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.planned ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="45878.00"
                />
                {errors.planned && <p className="mt-1 text-sm text-red-600">{errors.planned}</p>}
              </div>

              {/* Actual Cost */}
              <div>
                <label htmlFor="actual" className="block text-sm font-medium text-gray-700 mb-2">
                  Actual Cost (Optional)
                </label>
                <input
                  type="number"
                  id="actual"
                  name="actual"
                  value={formData.actual}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.actual ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="54877.99"
                />
                {errors.actual && <p className="mt-1 text-sm text-red-600">{errors.actual}</p>}
              </div>
            </div>

            {/* Variance Display */}
            {(formData.planned || formData.actual) && (
              <div className="mt-4 bg-white p-4 rounded-md border">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Cost Summary</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">PENDING:</span>
                    <div className="font-medium">{formatCurrency(formData.planned)}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Actual:</span>
                    <div className="font-medium">{formatCurrency(formData.actual)}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Variance:</span>
                    <div className="font-medium">{getVarianceDisplay(variance)}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Additional Details Section */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Additional Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Supplier Name */}
              <div>
                <label htmlFor="supplier-name" className="block text-sm font-medium text-gray-700 mb-2">
                  Supplier Name
                </label>
                <input
                  type="text"
                  id="supplier-name"
                  name="supplierName"
                  value={formData.supplierName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter supplier name"
                />
              </div>

              {/* Part Number */}
              <div>
                <label htmlFor="part-number" className="block text-sm font-medium text-gray-700 mb-2">
                  Part Number
                </label>
                <input
                  type="text"
                  id="part-number"
                  name="partNumber"
                  value={formData.partNumber}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter part number"
                />
              </div>

              {/* Approved By */}
              <div>
                <label htmlFor="approved-by" className="block text-sm font-medium text-gray-700 mb-2">
                  Approved By
                </label>
                <input
                  type="text"
                  id="approved-by"
                  name="approvedBy"
                  value={formData.approvedBy}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter approver name"
                />
              </div>

              {/* Approval Status */}
              <div>
                <label htmlFor="approval-status" className="block text-sm font-medium text-gray-700 mb-2">
                  Approval Status
                </label>
                <select
                  id="approval-status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {statusOptions.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              {/* Last Updated By */}
              <div>
                <label htmlFor="last-updated-by" className="block text-sm font-medium text-gray-700 mb-2">
                  Last Updated By
                </label>
                <input
                  type="text"
                  id="last-updated-by"
                  name="lastUpdatedBy"
                  value={formData.lastUpdatedBy}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your name"
                />
              </div>
            </div>

            {/* Reason */}
            <div className="mt-4">
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Variance/Delay
              </label>
              <textarea
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                rows={3}
                maxLength={1000}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.reason ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Explain any variance or delay reasons..."
              />
              <div className="mt-1 text-sm text-gray-500">
                {formData.reason.length}/1000 characters
              </div>
              {errors.reason && <p className="mt-1 text-sm text-red-600">{errors.reason}</p>}
            </div>

            {/* Remarks */}
            <div className="mt-4">
              <label htmlFor="remarks" className="block text-sm font-medium text-gray-700 mb-2">
                Additional Remarks
              </label>
              <textarea
                id="remarks"
                name="remarks"
                value={formData.remarks}
                onChange={handleInputChange}
                rows={3}
                maxLength={1000}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.remarks ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Any additional notes or comments..."
              />
              <div className="mt-1 text-sm text-gray-500">
                {formData.remarks.length}/1000 characters
              </div>
              {errors.remarks && <p className="mt-1 text-sm text-red-600">{errors.remarks}</p>}
            </div>

            {/* Documents Links */}
            <div className="mt-4">
              <label htmlFor="documents-links" className="block text-sm font-medium text-gray-700 mb-2">
                Document Links
              </label>
              <textarea
                id="documents-links"
                name="documentsLinks"
                value={formData.documentsLinks}
                onChange={handleInputChange}
                rows={2}
                maxLength={2000}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.documentsLinks ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter URLs to relevant documents, separated by commas..."
              />
              <div className="mt-1 text-sm text-gray-500">
                {formData.documentsLinks.length}/2000 characters
              </div>
              {errors.documentsLinks && <p className="mt-1 text-sm text-red-600">{errors.documentsLinks}</p>}
            </div>
          </div>

          {/* File Upload Section */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Document Upload</h3>
            
            <div className="mb-4">
              <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-2">
                Upload Supporting Documents
              </label>
              <input
                type="file"
                id="file-upload"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.gif"
                onChange={handleFileUpload}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="mt-1 text-sm text-gray-500">
                Supported formats: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, JPEG, GIF
              </div>
            </div>

            {/* Uploaded Files Display */}
            {uploadedFiles.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Uploaded Files:</h4>
                <div className="space-y-2">
                  {uploadedFiles.map((file) => (
                    <div key={file.id} className="flex items-center justify-between bg-white p-3 rounded border">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{file.name}</p>
                          <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(file.id)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-6 py-2 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isSubmitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isSubmitting ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Submitting...
                </span>
              ) : (
                'Add Milestone'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AddMilestoneForm;