import React, { useState, useEffect,useCallback } from 'react';
import jsPDF from 'jspdf'; // Use default import
import autoTable from 'jspdf-autotable';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { TrendingUp,ArrowLeft,LogOut, TrendingDown,Loader2,Truck,ChevronsRight,Scale,DollarSign,Eye, Package,Ship,FileText,RefreshCw, Download,FileDown, FileUp,Filter, Calendar, Settings,Trash2, Settings2,ChevronRight, AlertTriangle, CheckCircle, Plus, Menu, X, Home, BarChart3, ShoppingCart, Globe, Users, Bell, Search, ChevronLeft, Car, IndianRupeeIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const exportToExcel = (data, fileName) => {
    if (typeof window.XLSX === 'undefined') { console.error("SheetJS library not found."); return; }
    const ws = window.XLSX.utils.json_to_sheet(data);
    const wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    window.XLSX.writeFile(wb, `${fileName}.xlsx`);
};



// --- Reusable Helper Components ---
const StatusBadge = ({ status }) => {
    const statusStyles = { APPROVED: 'bg-green-100 text-green-800', PENDING: 'bg-yellow-100 text-yellow-800', COMPLETED: 'bg-blue-100 text-blue-800', REJECTED: 'bg-red-100 text-red-800', OBSOLETE: 'bg-gray-100 text-gray-800' };
    return <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[status] || 'bg-gray-100 text-gray-800'}`}>{status}</span>;
};

const ImpactDisplay = ({ impact }) => {
    const isIncrease = impact > 0;
    const isDecrease = impact < 0;
    const colorClass = isIncrease ? 'text-red-600' : isDecrease ? 'text-green-600' : 'text-gray-500';
    return <span className={`font-semibold ${colorClass}`}>{isIncrease ? '▲' : isDecrease ? '▼' : ''} ₹{Math.abs(impact).toFixed(2)}</span>;
};

const LoadingSpinner = () => (
    <div className="flex justify-center items-center p-10">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
    </div>
);

const ErrorMessage = ({ message }) => (
    <div className="p-4 bg-red-50 text-red-700 rounded-md text-center">
        <p>{message}</p>
    </div>
);

const Dashboard = () => {
  const [projectData, setProjectData] = useState([]);
  // Fetch real data from backend (example: on mount)
  useEffect(() => {
    const fetchProjectData = async () => {
      // Replace formData, variance, uploadedFiles with actual values or remove if not needed
      // Example fetch for GET request (customize as needed)
      try {
        // Retrieve token from localStorage or your auth provider
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:8080/api/milestones', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // Add this line
          }
        });
        if (response.ok) {
          const data = await response.json();
          setProjectData(data);
        } else {
          // Handle error
          setProjectData([]);
        }
      } catch (error) {
        // Handle error
        setProjectData([]);
      }
    };
    fetchProjectData();
  }, []);


  const [activeTab, setActiveTab] = useState('overview');
  // const [selectedProject, setSelectedProject] = useState('Project Alpha');
  const [selectedModel, setSelectedModel] = useState('Model X');
  const [dateRange, setDateRange] = useState('monthly');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  
  const sidebarItems = [
    { id: 'overview', label: 'Dashboard', icon: Home, tab: 'overview' },
    { id: 'projects', label: 'Project Costing', icon: Package, tab: 'projects' },
    { id: 'materials', label: 'Series Cost Managements', icon: Car, tab: 'materials' },
    { id: 'localization', label: 'Localization', icon: Globe, tab: 'localization' },
    { id: 'suppliers', label: 'Suppliers', icon: Users, tab: 'Supplier management and performance' },
    { id: 'reports', label: 'Reports', icon: FileText, tab: 'reports' },
    
  ];
 
  const MetricCard = ({ title, value, change, icon: Icon, color = 'blue' }) => (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`text-2xl font-bold text-${color}-600`}>{value}</p>
          {change && (
            <div className={`flex items-center text-sm ${change > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {change > 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              {Math.abs(change)}% vs last month
            </div>
          )}
        </div>
        <Icon className={`w-8 h-8 text-${color}-600`} />
      </div>
    </div>
  );

  // Group project data by projectID
  const groupedProjects = projectData.reduce((acc, item) => {
  if (!acc[item.projectID]) acc[item.projectID] = [];
  acc[item.projectID].push(item);
  return acc;
}, {});



  const DataTable = ({ data, columns, title }) => (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-black">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col, index) => (
                <th key={index} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((row, index) => (
              <tr key={index} className="hover:bg-gray-50">
                {columns.map((col, colIndex) => (
                  <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {col.render ? col.render(row[col.key], row, index) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
  



const Overview = () => {
  const [projectData, setProjectData] = useState([]);
  const [bomData, setBomData] = useState([]);
  const [importCostData, setImportCostData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from all three APIs
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const token = localStorage.getItem('token');
        
        if (!token) {
          throw new Error('No authentication token found. Please login again.');
        }

        const headers = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        };

        // Fetch all data in parallel
        const [milestonesResponse, bomResponse, importCostsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/milestones`, { method: 'GET', headers }),
          fetch(`${API_BASE_URL}/bom-changes/all`, { method: 'GET', headers }),
          fetch(`${API_BASE_URL}/import-costs/all`, { method: 'GET', headers })
        ]);

        // Check for authentication failures
        if (milestonesResponse.status === 401 || bomResponse.status === 401 || importCostsResponse.status === 401) {
          localStorage.removeItem('token');
          throw new Error('Authentication failed. Please login again.');
        }

        // Check for other errors
        if (!milestonesResponse.ok) throw new Error('Could not fetch milestones data.');
        if (!bomResponse.ok) throw new Error('Could not fetch BOM changes data.');
        if (!importCostsResponse.ok) throw new Error('Could not fetch import costs data.');

        // Parse responses
        const [milestonesData, bomChangesData, importCostsData] = await Promise.all([
          milestonesResponse.json(),
          bomResponse.json(),
          importCostsResponse.json()
        ]);

        setProjectData(milestonesData);
        setBomData(bomChangesData);
        setImportCostData(importCostsData);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setError(error.message);
        
        // Handle authentication errors
        if (error.message.includes('Authentication failed') || error.message.includes('No authentication token')) {
          // Redirect to login or show login modal
          // window.location.href = '/login';
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Calculate comprehensive metrics from all data sources
  // Fixed calculateMetrics function
const calculateMetrics = () => {
  console.log('Project data sample:', projectData[0]);
  console.log('All project data:', projectData);
  console.log('BOM data:', bomData);
  console.log('Import cost data:', importCostData);

  if (!projectData.length && !bomData.length && !importCostData.length) {
    return {
      totalProjectCost: 0,
      materialVariance: 0,
      seriesChanges: 0,
      localizationPercent: 0,
      totalImportCosts: 0
    };
  }

  // Project costs from milestones - try multiple possible property names
const totalProjectCost = projectData.reduce((sum, project) => {
  const cost = project.actual || 0;
  const numericCost = typeof cost === 'string' ? parseFloat(cost.replace(/[^\d.-]/g, '')) : Number(cost);
  return sum + (isNaN(numericCost) ? 0 : numericCost);
}, 0);
console.log('Final totalProjectCost:', totalProjectCost);

  // Material variance calculation with better error handling
  const milestonesVariance = projectData.reduce((sum, project) => {
  console.log('Variance project:', project);
  
  // Try variance field first
  if (project.variance !== undefined) {
    const variance = parseFloat(project.variance || 0);
    console.log('Using project.variance:', variance);
    return sum + (isNaN(variance) ? 0 : variance);
  }
  
  // Otherwise calculate from planned vs actual
  const planned = parseFloat(project.planned || 0);
  const actual = parseFloat(project.actual || 0);
  const calculatedVariance = actual - planned;
  console.log('planned:', planned, 'actual:', actual, 'variance:', calculatedVariance);
  
  return sum + (isNaN(calculatedVariance) ? 0 : calculatedVariance);
}, 0);
console.log('Total milestonesVariance:', milestonesVariance);

  const bomImpact = bomData.reduce((sum, bom) => {
    const impact = bom.impact || bom.costImpact || 0;
    const numericImpact = typeof impact === 'string' ? parseFloat(impact.replace(/[^\d.-]/g, '')) : Number(impact);
    return sum + (isNaN(numericImpact) ? 0 : numericImpact);
  }, 0);

  const materialVariance = milestonesVariance + bomImpact;

  // Series changes from BOM data
  const seriesChanges = bomData.length;

  // Import costs total with better error handling
  const totalImportCosts = importCostData.reduce((sum, cost) => {
    const costValue = cost.totalCost || 
                     cost.cost || 
                     cost.amount || 
                     0;
    
    const numericCost = typeof costValue === 'string' ? parseFloat(costValue.replace(/[^\d.-]/g, '')) : Number(costValue);
    return sum + (isNaN(numericCost) ? 0 : numericCost);
  }, 0);

  // Localization percentage (projects over budget vs total)
  const overBudgetProjects = projectData.filter(project => {
    // Check multiple possible properties for over budget status
    return project.overBudget === true || 
           project.isOverBudget === true || 
           project.status === 'overbudget' ||
           project.budgetStatus === 'over';
  }).length;
  
  const localizationPercent = projectData.length > 0 
    ? (overBudgetProjects / projectData.length) * 100 
    : 0;

  console.log('Calculated metrics:', {
    totalProjectCost,
    materialVariance,
    seriesChanges,
    localizationPercent,
    totalImportCosts
  }); // Debug log

  return {
    totalProjectCost,
    materialVariance,
    seriesChanges,
    localizationPercent,
    totalImportCosts
  };
};

  // Generate Monthly Cost Trends from BOM Changes
  const generateBOMChanges = () => {
    const monthlyData = {};
    
    bomData.forEach(bom => {
      const date = new Date(bom.effectiveDate || bom.createdAt);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthKey,
          impact: 0,
          changes: 0
        };
      }
      
      monthlyData[monthKey].impact += Math.abs(bom.impact || 0);
      monthlyData[monthKey].changes += 1;
    });

    // Add milestone data to monthly trends
    projectData.forEach(project => {
      const date = new Date(project.createdAt);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthKey,
          impact: 0,
          changes: 0
        };
      }
      
      const variance = (project.unitActualCost || 0) - (project.unitPlannedCost || 0);
      monthlyData[monthKey].impact += Math.abs(variance);
      monthlyData[monthKey].changes += 1;
    });

    return Object.values(monthlyData).sort((a, b) => {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return months.indexOf(a.month) - months.indexOf(b.month);
    });
  };

  // Generate Import Cost Breakdown from actual import costs data
  const generateImportCosts = () => {
    const monthlyData = {};
    
    importCostData.forEach(cost => {
      const date = new Date(cost.createdAt || cost.importDate);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthKey,
          freight: 0,
          duty: 0,
          clearance: 0
        };
      }
      
      // Use actual cost breakdown if available, otherwise distribute total cost
      if (cost.freightCost && cost.dutyCost && cost.clearanceCost) {
        monthlyData[monthKey].freight += cost.freightCost;
        monthlyData[monthKey].duty += cost.dutyCost;
        monthlyData[monthKey].clearance += cost.clearanceCost;
      } else {
        // Distribute total cost if breakdown not available
        const totalCost = cost.totalCost || cost.cost || 0;
        monthlyData[monthKey].freight += Math.round(totalCost * 0.4);
        monthlyData[monthKey].duty += Math.round(totalCost * 0.35);
        monthlyData[monthKey].clearance += Math.round(totalCost * 0.25);
      }
    });

    return Object.values(monthlyData).sort((a, b) => {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return months.indexOf(a.month) - months.indexOf(b.month);
    });
  };

  // Generate Project Status Distribution
  const generateProjectStatusData = () => {
    const statusData = {};
    
    // Count milestone approval statuses
    projectData.forEach(project => {
      const status = project.approvalStatus || 'Pending';
      statusData[status] = (statusData[status] || 0) + 1;
    });

    // Count BOM change statuses
    bomData.forEach(bom => {
      const status = bom.status || 'PENDING';
      const displayStatus = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
      statusData[displayStatus] = (statusData[displayStatus] || 0) + 1;
    });

    return Object.entries(statusData).map(([name, value]) => ({
      name,
      value,
      fill: getStatusColor(name)
    }));
  };

  // Helper function for status colors
  const getStatusColor = (status) => {
    const colors = {
      'Approved': '#22c55e',
      'Pending': '#f59e0b',
      'Rejected': '#ef4444',
      'Completed': '#8b5cf6',
      'In Progress': '#3b82f6'
    };
    return colors[status] || '#6b7280';
  };

  const metrics = calculateMetrics();
  const bomChanges = generateBOMChanges();
  const importCosts = generateImportCosts();
  const projectStatusData = generateProjectStatusData();

  // Calculate percentage changes
  const calculateChange = (current, previous = current * 0.95) => {
    return ((current - previous) / previous * 100).toFixed(1);
  };

  if (loading) {
    return (
      <div className="space-y-6 gap-x-6">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-600">Loading dashboard data...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 gap-x-6">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-red-600">Error loading data: {error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="ml-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 gap-x-6">
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <MetricCard 
          title="Total Project Cost" 
          value={`₹${(metrics.totalProjectCost / 100000).toFixed(1)}L`} 
          change={parseFloat(calculateChange(metrics.totalProjectCost))} 
          icon={IndianRupeeIcon} 
          color="blue" 
        />
        <MetricCard 
          title="Material Variance" 
          value={`₹${(Math.abs(metrics.materialVariance) / 1000).toFixed(0)}K`} 
          change={-Math.abs(parseFloat(calculateChange(Math.abs(metrics.materialVariance))))} 
          icon={TrendingDown} 
          color="green" 
        />
        <MetricCard 
          title="BOM Changes" 
          value={metrics.seriesChanges.toString()} 
          change={parseFloat(calculateChange(metrics.seriesChanges, metrics.seriesChanges * 0.85))} 
          icon={Package} 
          color="orange" 
        />
        <MetricCard 
          title="Projects Over Budget" 
          value={`${metrics.localizationPercent.toFixed(0)}%`} 
          change={parseFloat(calculateChange(metrics.localizationPercent, metrics.localizationPercent * 0.9))} 
          icon={CheckCircle} 
          color="purple" 
        />
        <MetricCard 
          title="Import Costs" 
          value={`₹${(metrics.totalImportCosts / 100000).toFixed(1)}L`} 
          change={parseFloat(calculateChange(metrics.totalImportCosts))} 
          icon={Truck} 
          color="indigo" 
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Cost Trends */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Cost Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={bomChanges}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => {
                  if (name.includes('₹')) {
                    return [`₹${value.toLocaleString()}`, name];
                  }
                  return [value, name];
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="impact" stroke="#8884d8" name="Cost Impact (₹)" strokeWidth={2} />
              <Line type="monotone" dataKey="changes" stroke="#82ca9d" name="# of Changes" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Import Cost Breakdown */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Import Cost Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={importCosts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [`₹${value.toLocaleString()}`, name]}
              />
              <Legend />
              <Area type="monotone" dataKey="freight" stackId="1" stroke="#8884d8" fill="#8884d8" name="Freight" />
              <Area type="monotone" dataKey="duty" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Duty" />
              <Area type="monotone" dataKey="clearance" stackId="1" stroke="#ffc658" fill="#ffc658" name="Clearance" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Project Status Distribution */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Project & BOM Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={projectStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {projectStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* BOM Changes Impact Analysis */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">BOM Changes Impact</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={generateBOMImpactData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [`₹${value.toLocaleString()}`, name]}
              />
              <Legend />
              <Bar dataKey="savings" fill="#22c55e" name="Cost Savings" />
              <Bar dataKey="increases" fill="#ef4444" name="Cost Increases" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Milestones */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Milestones</h3>
          <div className="space-y-3">
            {projectData.slice(0, 5).map((project, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                <div>
                  <p className="font-medium text-sm">{project.projectName}</p>
                  <p className="text-xs text-gray-500">{project.milestone}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-sm">₹{(project.unitActualCost || 0).toLocaleString()}</p>
                  <p className={`text-xs ${project.overBudget ? 'text-red-500' : 'text-green-500'}`}>
                    {project.overBudget ? 'Over Budget' : 'On Track'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent BOM Changes */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent BOM Changes</h3>
          <div className="space-y-3">
            {bomData.slice(0, 5).map((bom, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                <div>
                  <p className="font-medium text-sm">{bom.partNumber}</p>
                  <p className="text-xs text-gray-500">{bom.changeType}</p>
                </div>
                <div className="text-right">
                  <p className={`font-medium text-sm ${bom.impact >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {bom.impact >= 0 ? '+' : ''}₹{Math.abs(bom.impact || 0).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">{bom.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Import Cost Summary */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Import Cost Summary</h3>
          <div className="space-y-3">
            {importCostData.slice(0, 5).map((cost, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                <div>
                  <p className="font-medium text-sm">{cost.supplier || cost.partNumber}</p>
                  <p className="text-xs text-gray-500">{cost.country || cost.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-sm">₹{(cost.totalCost || cost.cost || 0).toLocaleString()}</p>
                  <p className="text-xs text-gray-500">{cost.status || 'Active'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Helper function to generate BOM impact data for chart
  function generateBOMImpactData() {
    const impactByType = {};
    
    bomData.forEach(bom => {
      const type = bom.changeType || 'UNKNOWN';
      const impact = bom.impact || 0;
      
      if (!impactByType[type]) {
        impactByType[type] = { type, savings: 0, increases: 0 };
      }
      
      if (impact < 0) {
        impactByType[type].savings += Math.abs(impact);
      } else {
        impactByType[type].increases += impact;
      }
    });

    return Object.values(impactByType);
  }
};

// Move searchTerm and filteredData state to the top level of the component
const [searchTerm, setSearchTerm] = useState('');


// Apply search filter only if there's a search term
const sortedData = [...projectData]
  .filter(item => item.date) // this ensures only items with date are processed
  .sort((a, b) => {
    const [yearA, monthA, dayA] = a.date.split('-').map(Number);
    const [yearB, monthB, dayB] = b.date.split('-').map(Number);
    const dateA = new Date(yearA, monthA - 1, dayA);
    const dateB = new Date(yearB, monthB - 1, dayB);
    return dateB - dateA;
  });

// Define filteredData for searching and filtering
const filteredData = sortedData.filter(item => {
  const search = searchTerm.toLowerCase();
  return (
    (item.milestone && item.milestone.toLowerCase().includes(search)) ||
            (item.milestone && item.milestone.toLowerCase().includes(search)) ||
          (item.reason && item.reason.toLowerCase().includes(search)) ||
          (item.date && item.date.toLowerCase().includes(search)) ||
          (item.projectName && item.projectName.toLowerCase().includes(search)) ||
          (item.projectID && item.projectID.toString().toLowerCase().includes(search))

    
    // (item.id && item.id.toString().includes(search))  

  );
});

function Projects() {
  const [searchTerm, setSearchTerm] = useState(""); 
  const [showCharts, setShowCharts] = useState({});
  const [chartType, setChartType] = useState('bar'); // 'bar', 'line', 'pie'

  // Colors for pie chart
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  // Toggle chart visibility for specific project
  const toggleChartVisibility = (projectId) => {
    setShowCharts(prev => ({
      ...prev,
      [projectId]: !prev[projectId]
    }));
  };

  function generateAllProjectsPDF() {
    Object.entries(groupedProjects).forEach(([projectId, milestones]) => {
      generateProjectPDF(
        projectId,
        {
          projectName: milestones[0]?.projectName,
          projectQuantity: milestones[0]?.projectQuantity
      // Generate PDF for all projects
    },
        milestones
      );
    });
  }
// Generate PDF for specific project
// Alternative PDF generation without autoTable plugin
// Only requires core jsPDF

/**
 * Generates a PDF report for a specific project using jsPDF and autoTable.
//  * @param {string|number} projectId - The project ID.
//  * @param {object} projectInfo - Object containing projectName and projectQuantity.
//  * @param {Array} milestones - Array of milestone objects for the project.
 */
function generateProjectPDF(projectId, projectInfo, milestones) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(`Project Report: ${projectInfo.projectName || projectId}`, 14, 18);
  doc.setFontSize(12);
  doc.text(`Project ID: ${projectId}`, 14, 28);
  doc.text(`Quantity: ${projectInfo.projectQuantity || 'N/A'}`, 14, 36);

  // Prepare table data
  const tableColumns = [
    { header: 'SI.NO', dataKey: 'si' },
    { header: 'Date', dataKey: 'date' },
    { header: 'Milestone', dataKey: 'milestone' },
    { header: 'Planned Cost', dataKey: 'planned' },
    { header: 'Actual Cost', dataKey: 'actual' },
    { header: 'Variance', dataKey: 'variance' },
    {header:'status',dataKey:'status'},
    { header: 'Reason', dataKey: 'reason' }
  ];
  const tableRows = milestones.map((item, idx) => ({
  si: idx + 1,
  date: item.date ? new Date(item.date).toLocaleDateString('en-GB') : '',
  milestone: item.milestone,
  planned: `Rs.${Number(item.planned || 0).toLocaleString("en-IN")}`,
  actual: `Rs.${Number(item.actual || 0).toLocaleString("en-IN")}`,
  variance: `Rs${Number(Math.abs(item.variance) || 0).toLocaleString("en-IN")} ${item.variance > 0 ? '(+)' : '(-)'}`,
  status: item.status,
  reason: item.reason
}));
  autoTable(doc, {
    startY: 44,
    head: [tableColumns.map(col => col.header)],
    body: tableRows.map(row => tableColumns.map(col => row[col.dataKey])),
    styles: { fontSize: 10 },
    headStyles: { fillColor: [52, 152, 219] }
  });

  doc.save(`Project_${projectId}_Report.pdf`);
}

const formatCurrency = (num) => {
  // FIX: Use formatToParts to build the currency string manually, which allows us
  // to exclude the literal space that the 'en-IN' locale adds by default.
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  
  const parts = formatter.formatToParts(num || 0);
  let result = '';
  for (const part of parts) {
    // The 'literal' part is the space we want to remove.
    if (part.type !== 'literal') {
      result += part.value;
    }
  }
  return result;
};

/**
 * Iterates through all projects and triggers PDF generation for each one.
 * Assumes `groupedProjects` is an object available in the scope, where keys are
 * project IDs and values are arrays of milestone objects.
 */
// 
  // Render individual project chart
  const renderProjectChart = (projectId, milestones) => {
    const chartData = milestones.map(milestone => ({
      milestone: milestone.milestone.length > 15 ? 
        milestone.milestone.substring(0, 15) + '...' : milestone.milestone,
      planned: milestone.planned,
      actual: milestone.actual,
      variance: milestone.variance
    }));

    const totalPlanned = milestones.reduce((sum, item) => sum + item.planned, 0);
    const totalActual = milestones.reduce((sum, item) => sum + item.actual, 0);
    const totalVariance = totalActual - totalPlanned;

    const pieData = [
      { name: 'Planned', value: totalPlanned, color: '#3b82f6' },
      { name: 'Actual', value: totalActual, color: '#10b981' }
    ];

    return (
      <div className="mt-6 bg-gray-50 rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-semibold text-gray-800">Project Analytics</h4>
          <div className="flex gap-2">
            <select 
              value={chartType} 
              onChange={(e) => setChartType(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm"
            >
              <option value="bar">Bar Chart</option>
              <option value="line">Line Chart</option>
              <option value="pie">Pie Chart</option>
            </select>
            <button
              onClick={() => generateProjectPDF(projectId, {
                projectName: milestones[0]?.projectName,
                projectQuantity: milestones[0]?.projectQuantity
              }, milestones)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
            >
              📄 Get PDF
            </button>
          </div>
        </div>
        
        
        <ResponsiveContainer width="100%" height={300}>
          {chartType === 'bar' && (
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="milestone" 
                tick={{ fontSize: 11, fill: '#6b7280' }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
              />
              <Tooltip 
                formatter={(value, name) => [
                  `₹${value.toLocaleString()}`, 
                  name === 'planned' ? 'Planned Cost' : 'Actual Cost'
                ]}
              />
              <Legend />
              <Bar dataKey="planned" fill="#3b82f6" name="Planned Cost" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" fill="#10b981" name="Actual Cost" radius={[4, 4, 0, 0]} />
            </BarChart>
          )}
          
          {chartType === 'line' && (
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="milestone" 
                tick={{ fontSize: 11, fill: '#6b7280' }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
              />
              <Tooltip 
                formatter={(value, name) => [
                  `₹${value.toLocaleString()}`, 
                  name === 'planned' ? 'Planned Cost' : 'Actual Cost'
                ]}
              />
              <Legend />
              <Line type="monotone" dataKey="planned" stroke="#3b82f6" strokeWidth={3} name="Planned Cost" />
              <Line type="monotone" dataKey="actual" stroke="#10b981" strokeWidth={3} name="Actual Cost" />
            </LineChart>
          )}
          
          {chartType === 'pie' && (
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ₹${value.toLocaleString()}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
            </PieChart>
          )}
        </ResponsiveContainer>
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <div className="text-xl font-bold text-blue-600">
              ₹{totalPlanned.toLocaleString()}
            </div>
            <div className="text-sm text-blue-700 mt-1">Total Planned</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <div className="text-xl font-bold text-green-600">
              ₹{totalActual.toLocaleString()}
            </div>
            <div className="text-sm text-green-700 mt-1">Total Actual</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <div className={`text-xl font-bold ${totalVariance > 0 ? 'text-red-600' : 'text-green-600'}`}>
              ₹{Math.abs(totalVariance).toLocaleString()}
            </div>
            <div className="text-sm text-gray-700 mt-1">
              {totalVariance > 0 ? 'Over Budget' : 'Under Budget'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <div className="flex justify-start mb-4">
          <Link
            to="/ProjectMilestoneCost"
            className="bg-gray-600 hover:bg-gray-800 text-white font-semibold px-4 py-2 rounded shadow inline-flex items-center gap-2"
          >
            <span className="text-xl">+</span>
            <span>Create Project</span>
          </Link>
        </div>
        
        {/* Global Actions */}
        
      </div>

      
      <div className="max-w-7xl mx-auto p-6 bg-white shadow-lg rounded-xl">
        <h2 className="text-2xl font-bold mb-4 text-gray-700">
          {searchTerm ? 'Search Results' : 'Recent Updates'}
        </h2>
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search all projects..."
            className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
  </div>
  {/* Assuming you have a variable allProjects (flattened list of milestones) */}
  {/*
    Comments inside JSX should be wrapped in curly braces.
    The following code for allProjects and filteredData should be outside JSX.
  */}
{/* Prepare allProjects and filteredData before JSX */}
{/* Define displayData as top 5 filteredData or all filteredData if searching */}
{(() => {
  // Prepare allProjects and filteredData
  const allProjects = Object.values(groupedProjects).flat();
  const filteredData = allProjects.filter(item =>
    item.projectName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.projectID?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.milestone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.reason?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  // Show top 5 recent updates if no search, otherwise show all filtered results
  var displayData = searchTerm ? filteredData : filteredData.slice(0, 5);
  return (
    <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-left text-gray-600">
                <thead className="bg-gray-200 text-xs text-gray-700 uppercase">
                  <tr>
                    <th className="px-4 py-3">SI.NO</th>
                    <th className="px-4 py-3">Project ID</th>
                    <th className='px-4 py-3'>Project Name</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Milestone</th>
                    <th className="px-4 py-3">Planned Cost</th>
                    <th className="px-4 py-3">Actual Cost</th>
                    <th className="px-4 py-3">Variance</th>
                    <th className="px-4 py-3">status</th>
                    <th className="px-4 py-3">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {displayData.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="px-4 py-6 text-center text-gray-500">
                        {searchTerm 
                          ? "No matching records found." 
                          : "No project data available."}
                      </td>
                    </tr>
                  ) : (
                    displayData.map((item, index) => (
                      <tr key={item.id || index} className="hover:bg-gray-50">
                        <td className='px-4 py-3'>{index + 1}</td>
                        <td className='px-4 py-3 font-mono text-gray-800'>{item.projectID}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{item.projectName}</td>
                        <td className="px-4 py-3">{new Date(item.date).toLocaleDateString('en-GB')}</td>
                        <td className="px-4 py-3">{item.milestone}</td>
                        <td className="px-4 py-3">₹{item.planned.toLocaleString()}</td>
                        <td className="px-4 py-3">₹{item.actual.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <span className={`font-semibold ${item.variance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            ₹{Math.abs(item.variance).toLocaleString()} {item.variance > 0 ? '↑' : '↓'}
                          </span>
                        </td>
                        <td className="px-4 py-3">{item.approvalStatus}</td>
                        <td className="px-4 py-3">{item.reason}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          );
        })()}
      </div>

      {/* Individual Project Sections */}
      {Object.entries(groupedProjects).map(([project_id, milestones]) => (
        <div key={project_id} className="mb-10">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold text-green-800 mb-2 flex items-center gap-x-3">
              {/* Project ID */}
              <span>
                Project ID: {milestones[0]?.projectID ?? 'N/A'}
              </span>

              {/* Separator */}
              <span className="text-gray-300">|</span>

              {/* Project Quantity */}
              <span className="text-base font-medium text-gray-600">
                Quantity: {milestones[0]?.projectQuantity ?? 'N/A'}
              </span>

              {/* Add Milestone Button */}
              <Link 
                to={`/project/${milestones[0]?.projectID}/${encodeURIComponent(milestones[0]?.projectName)}/${milestones[0]?.projectQuantity}/add-milestone`}

                className="inline-flex items-center justify-center w-8 h-8 bg-gray-600 text-white rounded-full hover:bg-orange-400 font-medium shadow-sm transition-colors"
                title="Add new milestone"
              >
                +
              </Link>

              {/* Chart and PDF Buttons - Positioned at the top */}
              <div className="ml-auto flex gap-2">
                <button
                  onClick={() => toggleChartVisibility(project_id)}
                  className="inline-flex items-center justify-center w-8 h-8 bg-gray-600 text-white rounded-full hover:bg-gray-950 transition-colors shadow-sm"
                  title={showCharts[project_id] ? 'Hide Charts' : 'View Charts'}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
  <path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75ZM9.75 8.625c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v11.25c0 1.035-.84 1.875-1.875 1.875h-.75a1.875 1.875 0 0 1-1.875-1.875V8.625ZM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 0 1 3 19.875v-6.75Z" />
</svg>


                </button>
                <button
                  onClick={() => generateProjectPDF(project_id, {
                    projectName: milestones[0]?.projectName,
                    projectQuantity: milestones[0]?.projectQuantity
                  }, milestones)}
                  className="inline-flex items-center justify-center w-8 h-8 bg-gray-600 text-white rounded-full hover:bg-gray-950 transition-colors shadow-sm"
                  title="Generate PDF Report"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
  <path fillRule="evenodd" d="M19.5 21a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3h-5.379a.75.75 0 0 1-.53-.22L11.47 3.66A2.25 2.25 0 0 0 9.879 3H4.5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h15Zm-6.75-10.5a.75.75 0 0 0-1.5 0v4.19l-1.72-1.72a.75.75 0 0 0-1.06 1.06l3 3a.75.75 0 0 0 1.06 0l3-3a.75.75 0 1 0-1.06-1.06l-1.72 1.72V10.5Z" clipRule="evenodd" />
</svg>

                </button>
              </div>
            </h3>
{/* Project Data Table */}
            <DataTable
              title={
                <span>
                  Project:{' '}
                  <span className="text-yellow-700 font-semibold">
                    {milestones[0]?.projectName || project_id}
                  </span>
                </span>
              }
              data={milestones}
              columns={[
                { header: 'SI.NO', render: (val, row, index) => index + 1 },
                { key:'date', header: 'Date' },
                { key: 'milestone', header: 'Milestone' },
                { key: 'planned', header: 'Planned Cost', render: (val) => `₹${val.toLocaleString()}` },
                { key: 'actual', header: 'Actual Cost', render: (val) => `₹${val.toLocaleString()}` },
                {
                  key: 'variance',
                  header: 'Variance',
                  render: (val) => (
                    <span className={val > 0 ? 'text-red-600' : 'text-green-600'}>
                      ₹{Math.abs(val).toLocaleString()} {val > 0 ? '↑' : '↓'}
                    </span>
                  ),
                },
{ key: 'approvalStatus', header: 'status', render: (val) => <StatusBadge status={val} /> },
                { key: 'reason', header: 'Reason' }
              ]}
            />
            
            {/* Individual Project Charts */}
            {showCharts[project_id] && renderProjectChart(project_id, milestones)}
          </div>
        </div>
      ))}
    </div>
  );
};
/* Duplicate StatusBadge removed to resolve redeclaration error. */
// --- Configuration ---
const API_BASE_URL = 'http://localhost:8080/api'; // IMPORTANT: Update this to your backend's URL

// --- Enums ---
// --- FIX ---
// Updated this array to match the values in your Java Enum `BomChangeType`
// The backend expects [NEW_PART, REDUCTION, ADDITION] as shown in the error.
const BomChangeType = ['NEW_PART', 'REDUCTION', 'ADDITION'];
const BomChangeStatus = ['PENDING'];

// --- Excel Utility Functions (using SheetJS) ---
const exportToExcel = (data, fileName) => {
    if (typeof window.XLSX === 'undefined') { console.error("SheetJS library not found."); return; }
    const ws = window.XLSX.utils.json_to_sheet(data);
    const wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    window.XLSX.writeFile(wb, `${fileName}.xlsx`);
};

const importFromExcel = (file, callback) => {
    if (typeof window.XLSX === 'undefined') { console.error("SheetJS library not found."); return; }
    const reader = new FileReader();
    reader.onload = (e) => {
        const data = e.target.result;
        const workbook = window.XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = window.XLSX.utils.sheet_to_json(worksheet);
        callback(json);
    };
    reader.readAsBinaryString(file);
};


// --- Reusable Helper Components ---
const StatusBadge = ({ status }) => {
    const statusStyles = { APPROVED: 'bg-green-100 text-green-800', PENDING: 'bg-yellow-100 text-yellow-800', COMPLETED: 'bg-blue-100 text-blue-800', REJECTED: 'bg-red-100 text-red-800', OBSOLETE: 'bg-gray-100 text-gray-800' };
    return <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[status] || 'bg-gray-100 text-gray-800'}`}>{status}</span>;
};

const ImpactDisplay = ({ impact }) => {
    const isIncrease = impact > 0;
    const isDecrease = impact < 0;
    const colorClass = isIncrease ? 'text-red-600' : isDecrease ? 'text-green-600' : 'text-gray-500';
    return <span className={`font-semibold ${colorClass}`}>{isIncrease ? '▲' : isDecrease ? '▼' : ''} ₹{Math.abs(impact).toFixed(2)}</span>;
};

const LoadingSpinner = () => (
    <div className="flex justify-center items-center p-10">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
    </div>
);

const ErrorMessage = ({ message }) => (
    <div className="p-4 bg-red-50 text-red-700 rounded-md text-center">
        <p>{message}</p>
    </div>
);


// --- View 1: BOM Dashboard Table View ---
const BOMDashboardView = ({ onNavigate, bomData, setBomData }) => {
    const [filteredData, setFilteredData] = useState(bomData);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [changeTypeFilter, setChangeTypeFilter] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const importInputRef = React.useRef(null);
    
    useEffect(() => {
        setFilteredData(bomData);
    }, [bomData]);
    
    useEffect(() => {
        const lowercasedTerm = searchTerm.toLowerCase();
        const results = bomData.filter(item =>
            (item.partName.toLowerCase().includes(lowercasedTerm) ||
            (item.partNumber && item.partNumber.toLowerCase().includes(lowercasedTerm)) ||
            item.supplier.toLowerCase().includes(lowercasedTerm) ||
            (item.model && item.model.toLowerCase().includes(lowercasedTerm))) &&
            (statusFilter === 'All' || item.status === statusFilter) &&
            (changeTypeFilter === 'All' || item.changeType === changeTypeFilter)
        );
        setFilteredData(results);
        setCurrentPage(1);
    }, [searchTerm, bomData, statusFilter, changeTypeFilter]);

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const firstItemIndex = (currentPage - 1) * itemsPerPage + 1;
    const lastItemIndex = Math.min(currentPage * itemsPerPage, filteredData.length);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) setCurrentPage(newPage);
    };
    
    const handleFileImport = async (e) => {
        const file = e.target.files[0];
        if (file) {
            const formData = new FormData();
            formData.append('file', file);

            try {
                const response = await fetch(`${API_BASE_URL}/bom-changes/saveAll`, {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) {
                    throw new Error('Failed to import Excel file.');
                }
                
                const newRecords = await response.json();
                setBomData(prev => [...newRecords, ...prev]);
                alert('Import successful!');

            } catch (error) {
                console.error("Excel import error:", error);
                alert('Error importing file. Please check the console.');
            }
        }
    };

    return (
        <div className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <h1 className="text-2xl font-semibold text-gray-900">BOM Changes</h1>
                <div className="flex space-x-2 md:space-x-4 w-full md:w-auto">
                    <button onClick={() => onNavigate('add-form')} className="flex-1 md:flex-none bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 text-sm transition-colors duration-200"><Plus className="w-4 h-4" />New</button>
                    <input type="file" ref={importInputRef} onChange={handleFileImport} className="hidden" accept=".xlsx, .xls"/>
                    <button onClick={() => importInputRef.current.click()} className="flex-1 md:flex-none bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 text-sm transition-colors duration-200"><FileUp className="w-4 h-4" />Import</button>
                    <button onClick={() => exportToExcel(filteredData, 'BOM_Changes_Report')} className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 text-sm transition-colors duration-200"><FileDown className="w-4 h-4" />Export</button>
                </div>
            </div>
            <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-3">
                        <div className="relative flex-1 min-w-full">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input type="text" placeholder="Search by model, part name, part number, or supplier..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500" />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-gray-500">Status</label>
                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 mt-1">
                            <option value="All">All Status</option>
                            {BomChangeStatus.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-gray-500">Change Type</label>
                        <select value={changeTypeFilter} onChange={e => setChangeTypeFilter(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 mt-1">
                            <option value="All">All Change Types</option>
                            {BomChangeType.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm">
                <div className="px-4 md:px-6 py-4 border-b"><h2 className="text-lg font-semibold text-gray-900">BOM Change Analysis</h2></div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1024px]">
                        <thead className="bg-gray-200">
                            <tr>
                                {['#', 'MODEL', 'EFFECTIVE DATE', 'PART NUMBER', 'PART NAME','Quantity', 'CHANGE TYPE', 'OLD COST', 'NEW COST', 'IMPACT', 'STATUS', 'SUPPLIER', 'DEPARTMENT', 'DOCUMENTS'].map(h => 
                                    <th key={h} className="px-3 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">{h}</th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {paginatedData.map((item, index) => (
                                <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors duration-150">
                                    <td className="px-3 py-3 text-sm text-gray-500">{firstItemIndex + index}</td>
                                    <td className="px-3 py-3 text-sm font-semibold text-gray-700">{item.model}</td>
                                    <td className="px-3 py-3 text-sm text-gray-900 whitespace-nowrap">{item.effectiveDate}</td>
                                    <td className="px-3 py-3 text-sm text-gray-500 font-mono">{item.partNumber}</td>
                                    <td className="px-3 py-3 text-sm text-gray-900 font-semibold max-w-xs truncate">{item.partName}</td>
                                    <td className='px-3 py-3 text-sm text-gray-900 font-semibold max-w-xs truncate'>{item.quantity}</td>
                                    <td className="px-3 py-3 text-sm text-gray-500">{item.changeType}</td>
                                    <td className="px-3 py-3 text-sm text-gray-500 text-right">₹{item.oldCost.toFixed(2)}</td>
                                    <td className="px-3 py-3 text-sm text-gray-500 text-right">₹{item.newCost.toFixed(2)}</td>
                                    <td className="px-3 py-3 text-sm"><ImpactDisplay impact={item.impact} /></td>
                                    <td className="px-3 py-3 text-sm"><StatusBadge status={item.status} /></td>
                                    <td className="px-3 py-3 text-sm text-gray-500 max-w-xs truncate">{item.supplier}</td>
                                    <td className="px-3 py-3 text-sm text-gray-500">{item.department}</td>
                                    <td className="px-3 py-3 text-sm">
                                        {item.document ? <button className="text-blue-600 hover:underline text-xs flex items-center gap-1"><Eye size={14}/>View</button> : <span className="text-gray-400 text-xs">N/A</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="px-4 md:px-6 py-4 border-t flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-gray-500">Showing {firstItemIndex} to {lastItemIndex} of {filteredData.length} results</div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="p-2 border rounded-md hover:bg-gray-50 disabled:opacity-50 transition-colors duration-150"><ChevronLeft size={16}/></button>
                        {[...Array(totalPages).keys()].map(num => <button key={num + 1} onClick={() => handlePageChange(num + 1)} className={`px-3 py-1 border rounded-md text-sm transition-colors duration-150 ${currentPage === num + 1 ? 'bg-blue-600 text-white' : 'hover:bg-gray-50'}`}>{num + 1}</button>)}
                        <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="p-2 border rounded-md hover:bg-gray-50 disabled:opacity-50 transition-colors duration-150"><ChevronRight size={16}/></button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- View 2: BOM Multi-Add Form View ---
const AddBOMFormView = ({ onNavigate, onDataUpdate }) => {
    const createNewRow = () => ({
        id: Date.now() + Math.random(),
        model: '', partName: '', partNumber: '',
        oldCost: '', newCost: '', quantity: 1,
        supplier: '', effectiveDate: '',
        changeType: BomChangeType[0], status: BomChangeStatus[0],
        department: '', remarks: ''
    });

    const [rows, setRows] = useState([createNewRow()]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        const submissionData = rows.map(({ id, ...rest }) => ({
            ...rest,
            oldCost: parseFloat(rest.oldCost) || 0,
            newCost: parseFloat(rest.newCost) || 0,
            quantity: parseInt(rest.quantity) || 1,
            impact: ((parseFloat(rest.newCost) || 0) - (parseFloat(rest.oldCost) || 0)) * (parseInt(rest.quantity) || 1)
        }));

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/bom-changes/saveAllJson`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(submissionData),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Submission failed: ${errorText}`);
            }

            const savedRecords = await response.json();
            onDataUpdate(prev => [...savedRecords, ...prev]);
            onNavigate('dashboard');
        } catch (err) {
            setError(err.message);
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-4 md:p-6">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
                <h1 className="text-2xl font-semibold text-gray-900">Add Multiple BOM Changes</h1>
                <button
                    onClick={() => onNavigate('dashboard')}
                    className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors duration-200"
                >
                    <ArrowLeft size={16} className="mr-2" />Back to Dashboard
                </button>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    {rows.map((row, index) => (
                        <div
                            key={row.id}
                            className="bg-white rounded-lg p-6 border shadow-md relative"
                        >
                            <span className="absolute -top-3 -left-3 bg-blue-600 text-white rounded-full h-7 w-7 flex items-center justify-center text-sm font-bold">
                                {index + 1}
                            </span>
                            {rows.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => setRows(rows.filter(r => r.id !== row.id))}
                                    className="absolute top-2 right-2 text-gray-400 hover:text-red-600 transition-colors duration-200"
                                >
                                    <Trash2 size={18} />
                                </button>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
                                {/* Part Name */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Part Name</label>
                                    <input
                                        type="text"
                                        value={row.partName}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, partName: e.target.value } : r))}
                                        required
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                                {/* Part Number */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Part Number</label>
                                    <input
                                        type="text"
                                        value={row.partNumber}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, partNumber: e.target.value } : r))}
                                        required
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                                {/* Model */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                                    <input
                                        type="text"
                                        value={row.model}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, model: e.target.value } : r))}
                                        required
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                                {/* Supplier */}
                                <div className="sm:col-span-2 lg:col-span-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                                    <input
                                        type="text"
                                        value={row.supplier}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, supplier: e.target.value } : r))}
                                        required
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                                {/* Old Cost */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Old Cost</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={row.oldCost}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, oldCost: e.target.value } : r))}
                                        required
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                                {/* New Cost */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">New Cost</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={row.newCost}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, newCost: e.target.value } : r))}
                                        required
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                                {/* Quantity */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={row.quantity}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, quantity: e.target.value } : r))}
                                        required
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                                {/* Effective Date */}
                                <div className="relative">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Effective Date</label>
                                    <Calendar className="w-4 h-4 absolute left-3 bottom-2.5 transform text-gray-400 pointer-events-none" />
                                    <input
                                        type="date"
                                        value={row.effectiveDate}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, effectiveDate: e.target.value } : r))}
                                        required
                                        className="w-full text-sm pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                {/* Department */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                                    <input
                                        type="text"
                                        value={row.department}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, department: e.target.value } : r))}
                                        required
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                                {/* Change Type */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Change Type</label>
                                    <select
                                        value={row.changeType}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, changeType: e.target.value } : r))}
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    >
                                        {BomChangeType.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                {/* Status */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                    <select
                                        value={row.status}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, status: e.target.value } : r))}
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    >
                                        {BomChangeStatus.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                                {/* Remarks */}
                                <div className="sm:col-span-2 lg:col-span-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                                    <input
                                        type="text"
                                        value={row.remarks}
                                        onChange={e => setRows(rows.map(r => r.id === row.id ? { ...r, remarks: e.target.value } : r))}
                                        className="w-full text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {error && <ErrorMessage message={error} />}

                {/* Action buttons */}
                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <button
                        type="button"
                        onClick={() => setRows([...rows, createNewRow()])}
                        className="w-full sm:w-auto bg-green-100 text-green-800 hover:bg-green-200 text-sm font-semibold px-4 py-2 rounded-lg transition-colors duration-200"
                    >
                        <Plus size={16} className="inline mr-2" />Add Another Row
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto flex items-center justify-center bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
                    >
                        <ChevronsRight size={16} className="mr-2" />
                        {isSubmitting ? 'Submitting...' : 'Submit All Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
};


// --- Main Component for the "BOM Changes" Tab ---
const BOMChangesTab = () => {
    const [view, setView] = useState('dashboard');
    const [bomData, setBomData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Get token from localStorage
            const token = localStorage.getItem('token');
            
            if (!token) {
                throw new Error('No authentication token found. Please login again.');
            }

            const response = await fetch(`${API_BASE_URL}/bom-changes/all`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    // Token expired or invalid
                    localStorage.removeItem('token');
                    throw new Error('Authentication failed. Please login again.');
                }
                throw new Error('Could not fetch BOM data.');
            }

            const data = await response.json();
            setBomData(data.sort((a, b) => new Date(b.effectiveDate) - new Date(a.effectiveDate)));
        } catch (err) {
            setError(err.message);
            console.error('BOM data fetch error:', err);
            
            // If authentication error, you might want to redirect to login
            if (err.message.includes('Authentication failed') || err.message.includes('No authentication token')) {
                // Handle redirect to login page or show login modal
                // window.location.href = '/login';
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;
    if (view === 'add-form') return <AddBOMFormView onNavigate={setView} onDataUpdate={setBomData} />;
    return <BOMDashboardView onNavigate={setView} bomData={bomData} setBomData={setBomData} />;
};
// --- Tab Content Components ---
const ImportCostsDashboardView = ({ onNavigate, records, setRecords }) => {
    const importInputRef = React.useRef(null);
    const [viewingDoc, setViewingDoc] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [supplierFilter, setSupplierFilter] = useState('All');
    const [filteredRecords, setFilteredRecords] = useState(records);

    const suppliers = ['All', ...new Set(records.map(r => r.supplier))];

    useEffect(() => {
        setFilteredRecords(records);
    }, [records]);

    useEffect(() => {
        const lowercasedTerm = searchTerm.toLowerCase();
        const results = records.filter(item =>
            (item.shipmentId.toLowerCase().includes(lowercasedTerm) ||
            item.supplier.toLowerCase().includes(lowercasedTerm) ||
            item.model.toLowerCase().includes(lowercasedTerm) ||
            item.partName.toLowerCase().includes(lowercasedTerm)) &&
            (supplierFilter === 'All' || item.supplier === supplierFilter)
        );
        setFilteredRecords(results);
    }, [searchTerm, records, supplierFilter]);

    const handleFileImport = (e) => {
        const file = e.target.files[0];
        if (file) {
            importFromExcel(file, (importedData) => {
                const formattedData = importedData.map((d, i) => ({...d, id: Date.now() + i, freight: +d.freight || 0, duty: +d.duty || 0, insurance: +d.insurance || 0 }));
                setRecords(prev => [...formattedData, ...prev]);
            });
        }
    };
    
    return (
        <div className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <h1 className="text-2xl font-semibold text-gray-900">Import Cost Analysis</h1>
                <div className="flex space-x-2 md:space-x-4 w-full md:w-auto">
                    <button onClick={() => onNavigate('add-form')} className="flex-1 md:flex-none bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 text-sm"><Plus className="w-4 h-4" />New</button>
                    <input type="file" ref={importInputRef} onChange={handleFileImport} className="hidden" accept=".xlsx, .xls"/>
                    <button onClick={() => importInputRef.current.click()} className="flex-1 md:flex-none bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 text-sm"><FileUp className="w-4 h-4" />Import</button>
                    <button onClick={() => exportToExcel(filteredRecords, 'Import_Costs_Report')} className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 text-sm"><FileDown className="w-4 h-4" />Export</button>
                </div>
            </div>
            <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-medium text-gray-500">Search</label>
                        <div className="relative flex-1 min-w-full mt-1">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input type="text" placeholder="Search records..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500" />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-gray-500">Supplier</label>
                        <select value={supplierFilter} onChange={e => setSupplierFilter(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 mt-1">
                            {suppliers.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
                    <h3 className="text-gray-500 text-sm font-medium">Total Freight Cost</h3>
                    <p className="text-3xl font-bold text-gray-800 mt-2">₹{filteredRecords.reduce((sum, r) => sum + r.freight, 0).toLocaleString()}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500">
                    <h3 className="text-gray-500 text-sm font-medium">Total Customs Duty</h3>
                    <p className="text-3xl font-bold text-gray-800 mt-2">₹{filteredRecords.reduce((sum, r) => sum + r.duty, 0).toLocaleString()}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-yellow-500">
                    <h3 className="text-gray-500 text-sm font-medium">Total Insurance & Fees</h3>
                    <p className="text-3xl font-bold text-gray-800 mt-2">₹{filteredRecords.reduce((sum, r) => sum + r.insurance, 0).toLocaleString()}</p>
                </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b"><h2 className="text-lg font-semibold">Detailed Import Records</h2></div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px]">
                        <thead className="bg-gray-200">
                            <tr>{['SI.NO', 'Shipment ID', 'Date', 'Supplier', 'Model', 'quantity','Part Name', 'Freight', 'Duty', 'Insurance', 'Total Cost', 'Document'].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">{h}</th>)}</tr>
                        </thead>
                        <tbody>
                            {filteredRecords.map((r, index) => (
                                <tr key={r.id} className="border-b">
                                    <td className="px-6 py-4 text-sm text-gray-500">{index + 1}</td>
                                    <td className="px-6 py-4">{r.shipmentId}</td>
                                    <td className="px-6 py-4">{r.date}</td>
                                    <td className="px-6 py-4">{r.supplier}</td>
                                    <td className="px-6 py-4">{r.model}</td>
                                    <td className="px-6 py-4">{r.quantity}</td>
                                    <td className="px-6 py-4">{r.partName}</td>
                                    <td className="px-6 py-4">₹{r.freight.toLocaleString()}</td>
                                    <td className="px-6 py-4">₹{r.duty.toLocaleString()}</td>
                                    <td className="px-6 py-4">₹{r.insurance.toLocaleString()}</td>
                                    <td className="px-6 py-4 font-semibold">₹{(r.freight + r.duty + r.insurance).toLocaleString()}</td>
                                    <td className="px-6 py-4">
                                        {r.document ? <button onClick={() => setViewingDoc(r.document)} className="text-blue-600 hover:underline text-xs flex items-center gap-1"><Eye size={14}/>View</button> : <span className="text-gray-400 text-xs">N/A</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {viewingDoc && <DocumentViewerModal docName={viewingDoc} onClose={() => setViewingDoc(null)} />}
        </div>
    );
};

const AddImportCostsView = ({ onNavigate, onDataUpdate }) => {
    const createNewRow = () => ({
        id: Date.now() + Math.random(), shipmentId: '', date: '', supplier: '', model: '', partName: '', freight: '', duty: '', insurance: '', document: null
    });
    const [rows, setRows] = useState([createNewRow()]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);
        const submissionData = rows.map(({ id, ...rest }) => ({ ...rest, freight: +rest.freight || 0, duty: +rest.duty || 0, insurance: +rest.insurance || 0 ,quantity: parseInt(rest.quantity) || 1}));
        
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/import-costs/saveAllJson`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(submissionData),
            });
            if (!response.ok) {
                throw new Error("Failed to submit import cost records.");
            }
            const savedRecords = await response.json();
            onDataUpdate(prev => [...savedRecords, ...prev]);
            onNavigate('dashboard');
        } catch (err) {
            setError(err.message);
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };
    const handleFileChange = (id, file) => {
        setRows(rows.map(row => row.id === id ? { ...row, document: file ? file.name : null } : row));
    };

    return (
        <div className="p-4 md:p-6">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
                <h1 className="text-2xl font-semibold text-gray-900">Add Multiple Import Records</h1>
                <button onClick={() => onNavigate('dashboard')} className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"><ArrowLeft size={16} className="mr-2" />Back to Dashboard</button>
            </div>
            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    {rows.map((row, index) => (
                        <div key={row.id} className="bg-white rounded-lg p-4 border shadow-sm relative">
                            <span className="absolute -top-3 -left-3 bg-blue-600 text-white rounded-full h-7 w-7 flex items-center justify-center text-sm font-bold">{index + 1}</span>
                            {rows.length > 1 && <button type="button" onClick={() => setRows(rows.filter(r => r.id !== row.id))} className="absolute top-2 right-2 text-gray-400 hover:text-red-600"><Trash2 size={18} /></button>}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                                <div><label className="block text-xs font-medium text-gray-600">Shipment ID</label><input type="text" value={row.shipmentId} onChange={e => setRows(rows.map(r => r.id === row.id ? {...r, shipmentId: e.target.value} : r))} required className="mt-1 w-full text-sm border-gray-300 rounded-md"/></div>
                                <div className="relative">
                                    <label className="block text-xs font-medium text-gray-600">Date</label>
                                    <Calendar className="w-4 h-4 absolute left-3 bottom-2.5 transform text-gray-400 pointer-events-none" />
                                    <input type="date" value={row.date} onChange={e => setRows(rows.map(r => r.id === row.id ? {...r, date: e.target.value} : r))} required className="mt-1 w-full text-sm pl-10 pr-4 py-2 border border-gray-300 rounded-md"/>
                                </div>
                                 <div><label className="block text-xs font-medium text-gray-600">quantity</label><input type="text" value={row.quantity} onChange={e => setRows(rows.map(r => r.id === row.id ? {...r, quantity: e.target.value} : r))} required className="mt-1 w-full text-sm border-gray-300 rounded-md"/></div>
                                <div><label className="block text-xs font-medium text-gray-600">Supplier</label><input type="text" value={row.supplier} onChange={e => setRows(rows.map(r => r.id === row.id ? {...r, supplier: e.target.value} : r))} required className="mt-1 w-full text-sm border-gray-300 rounded-md"/></div>
                                <div><label className="block text-xs font-medium text-gray-600">Model</label><input type="text" value={row.model} onChange={e => setRows(rows.map(r => r.id === row.id ? {...r, model: e.target.value} : r))} required className="mt-1 w-full text-sm border-gray-300 rounded-md"/></div>
                                <div><label className="block text-xs font-medium text-gray-600">Part Name</label><input type="text" value={row.partName} onChange={e => setRows(rows.map(r => r.id === row.id ? {...r, partName: e.target.value} : r))} required className="mt-1 w-full text-sm border-gray-300 rounded-md"/></div>
                                <div><label className="block text-xs font-medium text-gray-600">Freight Cost</label><input type="number" value={row.freight} onChange={e => setRows(rows.map(r => r.id === row.id ? {...r, freight: e.target.value} : r))} required className="mt-1 w-full text-sm border-gray-300 rounded-md"/></div>
                                <div><label className="block text-xs font-medium text-gray-600">Duty Cost</label><input type="number" value={row.duty} onChange={e => setRows(rows.map(r => r.id === row.id ? {...r, duty: e.target.value} : r))} required className="mt-1 w-full text-sm border-gray-300 rounded-md"/></div>
                                <div><label className="block text-xs font-medium text-gray-600">Insurance Cost</label><input type="number" value={row.insurance} onChange={e => setRows(rows.map(r => r.id === row.id ? {...r, insurance: e.target.value} : r))} required className="mt-1 w-full text-sm border-gray-300 rounded-md"/></div>
                                <div><label className="block text-xs font-medium text-gray-600">Document</label><input type="file" onChange={e => handleFileChange(row.id, e.target.files[0])} className="mt-1 w-full text-sm"/></div>
                            </div>
                        </div>
                    ))}
                </div>
                {error && <ErrorMessage message={error} />}
                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <button type="button" onClick={() => setRows([...rows, createNewRow()])} className="w-full sm:w-auto bg-green-100 text-green-800 hover:bg-green-200 text-sm font-semibold px-4 py-2 rounded-lg"><Plus size={16} className="inline mr-2" />Add Row</button>
                    <button type="submit" disabled={isSubmitting} className="w-full sm:w-auto flex items-center justify-center bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"><ChevronsRight size={16} className="mr-2" />{isSubmitting ? 'Submitting...' : 'Submit Records'}</button>
                </div>
            </form>
        </div>
    );
};


const ImportCostsTab = () => {
    const [view, setView] = useState('dashboard');
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Get token from localStorage
            const token = localStorage.getItem('token');
            
            if (!token) {
                throw new Error('No authentication token found. Please login again.');
            }

            const response = await fetch(`${API_BASE_URL}/import-costs/all`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    // Token expired or invalid
                    localStorage.removeItem('token');
                    throw new Error('Authentication failed. Please login again.');
                }
                throw new Error('Could not fetch import cost data.');
            }

            const data = await response.json();
            setRecords(data);
        } catch (err) {
            setError(err.message);
            console.error('Import costs fetch error:', err);
            
            // If authentication error, you might want to redirect to login
            if (err.message.includes('Authentication failed') || err.message.includes('No authentication token')) {
                // Handle redirect to login page or show login modal
                // window.location.href = '/login';
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;
    if (view === 'add-form') return <AddImportCostsView onNavigate={setView} onDataUpdate={setRecords} />;
    return <ImportCostsDashboardView onNavigate={setView} records={records} setRecords={setRecords} />;
};

const DocumentViewerModal = ({ docName, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-lg text-center">
            <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Viewing Document</h3>
                <p className="p-4 bg-gray-100 rounded-md border">{docName}</p>
            </div>
            <div className="p-4 border-t text-right">
                <button onClick={onClose} className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 text-sm">Close</button>
            </div>
        </div>
    </div>
);

const generatePDF = (reportData, reportType, timeframe, selectedPeriod, selectedModel = null) => {
    const doc = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>${reportType} Report</title>
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    margin: 20px; 
                    color: #333; 
                }
                .header { 
                    text-align: center; 
                    margin-bottom: 30px; 
                    border-bottom: 2px solid #3b82f6; 
                    padding-bottom: 20px; 
                }
                .company-logo { 
                    font-size: 24px; 
                    font-weight: bold; 
                    color: #3b82f6; 
                    margin-bottom: 10px; 
                }
                .report-title { 
                    font-size: 20px; 
                    margin: 10px 0; 
                }
                .report-meta { 
                    color: #666; 
                    font-size: 14px; 
                }
                table { 
                    width: 100%; 
                    border-collapse: collapse; 
                    margin: 20px 0; 
                }
                th, td { 
                    border: 1px solid #ddd; 
                    padding: 12px; 
                    text-align: left; 
                }
                th { 
                    background-color: #f8f9fa; 
                    font-weight: bold; 
                    color: #374151; 
                }
                .summary-card { 
                    background: #f8f9fa; 
                    border-left: 4px solid #3b82f6; 
                    padding: 15px; 
                    margin: 10px 0; 
                    border-radius: 4px; 
                }
                .positive-impact { color: #dc2626; }
                .negative-impact { color: #059669; }
                .footer { 
                    margin-top: 40px; 
                    text-align: center; 
                    font-size: 12px; 
                    color: #666; 
                    border-top: 1px solid #ddd; 
                    padding-top: 20px; 
                }
                @media print {
                    body { margin: 0; }
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <div class="company-logo">Material Cost Management System</div>
                <h1 class="report-title">${reportType}</h1>
                <div class="report-meta">
                    Generated on: ${new Date().toLocaleDateString()} | 
                    Period: ${timeframe} (${selectedPeriod}) |
                    ${selectedModel ? `Model: ${selectedModel}` : ''}
                </div>
            </div>
            
            ${generateReportContent(reportData, reportType)}
            
            <div class="footer">
                <p>This report was automatically generated by the Material Cost Management System</p>
                <p>For questions or support, please contact the operations team</p>
            </div>
        </body>
        </html>
    `;
    
    // Create blob and download
    const blob = new Blob([doc], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportType.replace(/\s+/g, '_')}_${timeframe}_${selectedPeriod}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    // Open in new window for printing
    const printWindow = window.open('', '_blank');
    printWindow.document.write(doc);
    printWindow.document.close();
};

const generateReportContent = (reportData, reportType) => {
    if (reportType === 'Model Summary Report') {
        return `
            <div class="summary-card">
                <h3>Summary</h3>
                <p>Total Models Analyzed: ${reportData.length}</p>
                <p>Total Changes: ${reportData.reduce((sum, item) => sum + item.changes, 0)}</p>
                <p>Total Net Impact: ₹${reportData.reduce((sum, item) => sum + item.impact, 0).toFixed(2)}</p>
            </div>
            
            <h2>Detailed Breakdown</h2>
            <table>
                <thead>
                    <tr>
                        <th>Model</th>
                        <th>Total Changes</th>
                        <th>Net Impact</th>
                        <th>Impact Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${reportData.map(item => `
                        <tr>
                            <td><strong>${item.model}</strong></td>
                            <td>${item.changes}</td>
                            <td class="${item.impact >= 0 ? 'positive-impact' : 'negative-impact'}">
                                $${item.impact.toFixed(2)}
                            </td>
                            <td>${item.impact >= 0 ? 'Cost Increase' : 'Cost Decrease'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } else if (reportType === 'Financial Impact Summary Report') {
        return `
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 20px 0;">
                <div class="summary-card" style="border-left-color: #dc2626;">
                    <h4>Cost Increases</h4>
                    <p style="font-size: 24px; font-weight: bold; color: #dc2626; margin: 10px 0;">
                        $${reportData.costIncrease.toFixed(2)}
                    </p>
                </div>
                <div class="summary-card" style="border-left-color: #059669;">
                    <h4>Cost Decreases</h4>
                    <p style="font-size: 24px; font-weight: bold; color: #059669; margin: 10px 0;">
                        $${Math.abs(reportData.costDecrease).toFixed(2)}
                    </p>
                </div>
                <div class="summary-card" style="border-left-color: #3b82f6;">
                    <h4>Net Impact</h4>
                    <p style="font-size: 24px; font-weight: bold; color: ${reportData.totalImpact >= 0 ? '#dc2626' : '#059669'}; margin: 10px 0;">
                        $${reportData.totalImpact.toFixed(2)}
                    </p>
                </div>
            </div>
            
            <h2>Impact Breakdown by Change Type</h2>
            <table>
                <thead>
                    <tr>
                        <th>Change Type</th>
                        <th>Net Impact</th>
                        <th>Impact Status</th>
                        <th>Percentage of Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${Object.entries(reportData.impactByType).map(([type, impact]) => {
                        const percentage = ((Math.abs(impact) / Math.abs(reportData.totalImpact)) * 100).toFixed(1);
                        return `
                            <tr>
                                <td><strong>${type}</strong></td>
                                <td class="${impact >= 0 ? 'positive-impact' : 'negative-impact'}">
                                    $${impact.toFixed(2)}
                                </td>
                                <td>${impact >= 0 ? 'Cost Increase' : 'Cost Decrease'}</td>
                                <td>${percentage}%</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    }
};



const ModelSummaryTab = ({ bomData }) => {
    const [timeframe, setTimeframe] = useState('monthly');
    const [selectedModel, setSelectedModel] = useState('All');
    const [reportData, setReportData] = useState([]);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
    const [selectedWeek, setSelectedWeek] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const models = ['All', ...new Set(bomData.map(d => d.model))];
    
    const handleGenerateReport = useCallback(async () => {
        setIsGenerating(true);
        
        // Simulate processing time for better UX
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const filtered = bomData.filter(item => {
            const itemDate = new Date(item.effectiveDate);
            if (timeframe === 'weekly') {
                if (!selectedWeek) return false;
                const [year, week] = selectedWeek.split('-W').map(Number);
                const firstDayOfYear = new Date(year, 0, 1);
                const days = (week - 1) * 7;
                const startDate = new Date(firstDayOfYear.setDate(firstDayOfYear.getDate() + days - firstDayOfYear.getDay() + 1));
                const endDate = new Date(startDate);
                endDate.setDate(startDate.getDate() + 6);
                return itemDate >= startDate && itemDate <= endDate;
            }
            if (timeframe === 'monthly') {
                const [year, month] = selectedMonth.split('-').map(Number);
                return itemDate.getFullYear() === year && itemDate.getMonth() === month - 1;
            }
            if (timeframe === 'yearly') {
                return itemDate.getFullYear() === selectedYear;
            }
            return true;
        }).filter(d => selectedModel === 'All' || d.model === selectedModel);

        const summary = filtered.reduce((acc, item) => {
            if (!acc[item.model]) acc[item.model] = { changes: 0, impact: 0 };
            acc[item.model].changes += 1;
            acc[item.model].impact += item.impact;
            return acc;
        }, {});
        
        const reportDataArray = Object.entries(summary).map(([model, data]) => ({model, ...data}));
        setReportData(reportDataArray);
        setIsGenerating(false);
    }, [timeframe, selectedModel, selectedYear, selectedMonth, selectedWeek, bomData]);

    const handleExportPDF = () => {
        const periodLabel = timeframe === 'yearly' ? selectedYear.toString() : 
                           timeframe === 'monthly' ? selectedMonth :
                           selectedWeek;
        
        generatePDF(reportData, 'Model Summary Report', timeframe, periodLabel, selectedModel);
    };
    
    useEffect(() => {
        const now = new Date();
        const firstDayOfYear = new Date(now.getFullYear(), 0, 1);
        const pastDaysOfYear = (now - firstDayOfYear) / 86400000;
        const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
        setSelectedWeek(`${now.getFullYear()}-W${String(weekNumber).padStart(2, '0')}`);
    }, []);

    useEffect(() => {
        handleGenerateReport();
    }, [handleGenerateReport]);

    const getPeriodLabel = () => {
        switch (timeframe) {
            case 'yearly': return selectedYear.toString();
            case 'monthly': return new Date(selectedMonth + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
            case 'weekly': return `Week ${selectedWeek.split('-W')[1]}, ${selectedWeek.split('-W')[0]}`;
            default: return '';
        }
    };

    return (
        <div className="p-4 md:p-6">
            <h1 className="text-2xl font-semibold text-gray-900 mb-6">Model Summary</h1>
            
            {/* Enhanced Controls */}
            <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
                <div className="flex flex-col sm:flex-row gap-4 items-center flex-wrap mb-4">
                    <select 
                        value={timeframe} 
                        onChange={e => setTimeframe(e.target.value)} 
                        className="border-gray-300 rounded-md w-full sm:w-auto p-2"
                    >
                        <option value="yearly">Yearly</option>
                        <option value="monthly">Monthly</option>
                        <option value="weekly">Weekly</option>
                    </select>
                    
                    {timeframe === 'yearly' && (
                        <input 
                            type="number" 
                            value={selectedYear} 
                            onChange={e => setSelectedYear(Number(e.target.value))} 
                            className="border-gray-300 rounded-md w-full sm:w-auto p-2" 
                        />
                    )}
                    
                    {timeframe === 'monthly' && (
                        <div className="relative w-full sm:w-auto">
                            <Calendar className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                            <input 
                                type="month" 
                                value={selectedMonth} 
                                onChange={e => setSelectedMonth(e.target.value)} 
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md"
                            />
                        </div>
                    )}
                    
                    {timeframe === 'weekly' && (
                        <div className="relative w-full sm:w-auto">
                            <Calendar className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                            <input 
                                type="week" 
                                value={selectedWeek} 
                                onChange={e => setSelectedWeek(e.target.value)} 
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md"
                            />
                        </div>
                    )}
                    
                    <select 
                        value={selectedModel} 
                        onChange={e => setSelectedModel(e.target.value)} 
                        className="border-gray-300 rounded-md w-full sm:w-auto p-2"
                    >
                        <option value="All">All Models</option>
                        {models.slice(1).map(m => (
                            <option key={m} value={m}>{m}</option>
                        ))}
                    </select>
                </div>
                
                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2">
                    <button 
                        onClick={handleGenerateReport} 
                        disabled={isGenerating}
                        className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 disabled:bg-blue-400"
                    >
                        <Settings2 size={16} className={isGenerating ? 'animate-spin' : ''} />
                        {isGenerating ? 'Generating...' : 'Generate Report'}
                    </button>
        {/* Removed erroneous toggleChartVisibility button */}
                
                <button 
                    onClick={handleExportPDF} 
                    disabled={reportData.length === 0}
                    className="w-full sm:w-auto bg-green-600 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 disabled:bg-gray-400"
                >
                    <Download size={16} />
                    Export PDF
                </button>
            </div>
        </div>

            {/* Summary Cards */}
            {reportData.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
                        <h3 className="text-sm font-medium text-gray-500">Total Models</h3>
                        <p className="text-2xl font-bold text-gray-900">{reportData.length}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-purple-500">
                        <h3 className="text-sm font-medium text-gray-500">Total Changes</h3>
                        <p className="text-2xl font-bold text-gray-900">{reportData.reduce((sum, item) => sum + item.changes, 0)}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-orange-500">
                        <h3 className="text-sm font-medium text-gray-500">Net Impact</h3>
                        <p className={`text-2xl font-bold ${reportData.reduce((sum, item) => sum + item.impact, 0) >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                            ₹{reportData.reduce((sum, item) => sum + item.impact, 0).toFixed(2)}
                        </p>
                    </div>
                </div>
            )}

            {/* Report Table */}
            <div className="bg-white rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b flex justify-between items-center">
                    <h2 className="text-lg font-semibold">
                        Report: {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} Summary for {selectedModel}
                    </h2>
                    <span className="text-sm text-gray-500">Period: {getPeriodLabel()}</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[500px]">
                        <thead className="bg-gray-200">
                            <tr>
                                {['Model', 'Total Changes', 'Net Impact', 'Impact Status'].map(h => (
                                    <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {reportData.map((data) => (
                                <tr key={data.model} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-semibold">{data.model}</td>
                                    <td className="px-6 py-4">{data.changes}</td>
                                    <td className="px-6 py-4"><ImpactDisplay impact={data.impact} /></td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                            data.impact >= 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                                        }`}>
                                            {data.impact >= 0 ? 'Cost Increase' : 'Cost Decrease'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const ImpactSummaryTab = ({ bomData }) => {
    const [timeframe, setTimeframe] = useState('monthly');
    const [reportData, setReportData] = useState(null);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
    const [selectedWeek, setSelectedWeek] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerateReport = useCallback(async () => {
        setIsGenerating(true);
        
        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const filtered = bomData.filter(item => {
            const itemDate = new Date(item.effectiveDate);
            if (timeframe === 'weekly') {
                if (!selectedWeek) return false;
                const [year, week] = selectedWeek.split('-W').map(Number);
                const firstDayOfYear = new Date(year, 0, 1);
                const days = (week - 1) * 7;
                const startDate = new Date(firstDayOfYear.setDate(firstDayOfYear.getDate() + days - (firstDayOfYear.getDay() || 7) + 1));
                const endDate = new Date(startDate);
                endDate.setDate(startDate.getDate() + 6);
                return itemDate >= startDate && itemDate <= endDate;
            }
            if (timeframe === 'monthly') {
                const [year, month] = selectedMonth.split('-').map(Number);
                return itemDate.getFullYear() === year && itemDate.getMonth() === month - 1;
            }
            if (timeframe === 'yearly') {
                return itemDate.getFullYear() === selectedYear;
            }
            return true;
        });
        
        const totalImpact = filtered.reduce((sum, item) => sum + item.impact, 0);
        const costIncrease = filtered.filter(i => i.impact > 0).reduce((sum, i) => sum + i.impact, 0);
        const costDecrease = filtered.filter(i => i.impact < 0).reduce((sum, i) => sum + i.impact, 0);
        const impactByType = filtered.reduce((acc, item) => {
            if (!acc[item.changeType]) acc[item.changeType] = 0;
            acc[item.changeType] += item.impact;
            return acc;
        }, {});

        setReportData({ totalImpact, costIncrease, costDecrease, impactByType });
        setIsGenerating(false);
    }, [timeframe, selectedYear, selectedMonth, selectedWeek, bomData]);

    const handleExportPDF = () => {
        const periodLabel = timeframe === 'yearly' ? selectedYear.toString() : 
                           timeframe === 'monthly' ? selectedMonth :
                           selectedWeek;
        
        generatePDF(reportData, 'Financial Impact Summary Report', timeframe, periodLabel);
    };

    useEffect(() => {
        const now = new Date();
        const firstDayOfYear = new Date(now.getFullYear(), 0, 1);
        const pastDaysOfYear = Math.floor((now - firstDayOfYear) / 86400000);
        const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
        setSelectedWeek(`${now.getFullYear()}-W${String(weekNumber).padStart(2, '0')}`);
    }, []);

    useEffect(() => {
        handleGenerateReport();
    }, [handleGenerateReport]);

    const getPeriodLabel = () => {
        switch (timeframe) {
            case 'yearly': return selectedYear.toString();
            case 'monthly': return new Date(selectedMonth + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
            case 'weekly': return `Week ${selectedWeek.split('-W')[1]}, ${selectedWeek.split('-W')[0]}`;
            default: return '';
        }
    };

    return (
        <div className="p-4 md:p-6">
            <h1 className="text-2xl font-semibold text-gray-900 mb-6">Financial Impact Summary</h1>
            
            {/* Enhanced Controls */}
            <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
                <div className="flex flex-col sm:flex-row gap-4 items-center flex-wrap mb-4">
                    <select 
                        value={timeframe} 
                        onChange={e => setTimeframe(e.target.value)} 
                        className="border-gray-300 rounded-md w-full sm:w-auto p-2"
                    >
                        <option value="yearly">Yearly</option>
                        <option value="monthly">Monthly</option>
                        <option value="weekly">Weekly</option>
                    </select>
                    
                    {timeframe === 'yearly' && (
                        <input 
                            type="number" 
                            value={selectedYear} 
                            onChange={e => setSelectedYear(Number(e.target.value))} 
                            className="border-gray-300 rounded-md w-full sm:w-auto p-2" 
                        />
                    )}
                    
                    {timeframe === 'monthly' && (
                        <div className="relative w-full sm:w-auto">
                            <Calendar className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                            <input 
                                type="month" 
                                value={selectedMonth} 
                                onChange={e => setSelectedMonth(e.target.value)} 
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md"
                            />
                        </div>
                    )}
                    
                    {timeframe === 'weekly' && (
                        <div className="relative w-full sm:w-auto">
                            <Calendar className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                            <input 
                                type="week" 
                                value={selectedWeek} 
                                onChange={e => setSelectedWeek(e.target.value)} 
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md"
                            />
                        </div>
                    )}
                </div>
                
                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2">
                    <button 
                        onClick={handleGenerateReport} 
                        disabled={isGenerating}
                        className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 disabled:bg-blue-400"
                    >
                        <Settings2 size={16} className={isGenerating ? 'animate-spin' : ''} />
                        {isGenerating ? 'Generating...' : 'Generate Report'}
                    </button>
                    
                    <button 
                        onClick={handleExportPDF} 
                        disabled={!reportData}
                        className="w-full sm:w-auto bg-green-600 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 disabled:bg-gray-400"
                    >
                        <Download size={16} />
                        Export PDF
                    </button>
                </div>
            </div>

            {reportData && (
                <>
                    {/* Impact Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div className="bg-white p-6 rounded-lg shadow-sm flex items-center gap-4 border-l-4 border-red-500">
                            <div className="bg-red-100 p-3 rounded-full">
                                <TrendingUp className="h-6 w-6 text-red-600" />
                            </div>
                            <div>
                                <h3 className="text-gray-500 text-sm">Cost Increases</h3>
                                <p className="text-2xl font-bold text-gray-800 mt-1">
                                    ₹{reportData.costIncrease.toFixed(2)}
                                </p>
                            </div>
                        </div>
                        
                        <div className="bg-white p-6 rounded-lg shadow-sm flex items-center gap-4 border-l-4 border-green-500">
                            <div className="bg-green-100 p-3 rounded-full">
                                <TrendingDown className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                                <h3 className="text-gray-500 text-sm">Cost Decreases</h3>
                                <p className="text-2xl font-bold text-gray-800 mt-1">
                                    ₹{Math.abs(reportData.costDecrease).toFixed(2)}
                                </p>
                            </div>
                        </div>
                        
                        <div className="bg-white p-6 rounded-lg shadow-sm flex items-center gap-4 border-l-4 border-blue-500">
                            <div className="bg-blue-100 p-3 rounded-full">
                                <Scale className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <h3 className="text-gray-500 text-sm">Net Impact</h3>
                                <p className={`text-2xl font-bold mt-1 ${reportData.totalImpact > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                    ₹{reportData.totalImpact.toFixed(2)}
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Impact Breakdown Table */}
                    <div className="bg-white rounded-lg shadow-sm">
                        <div className="px-6 py-4 border-b flex justify-between items-center">
                            <h2 className="text-lg font-semibold">
                                Impact Breakdown by Change Type ({timeframe})
                            </h2>
                            <span className="text-sm text-gray-500">Period: {getPeriodLabel()}</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[500px]">
                                <thead className="bg-gray-200">
                                    <tr>
                                        {['Change Type', 'Net Impact', 'Impact Status', 'Percentage of Total'].map(h => (
                                            <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(reportData.impactByType)
                                        .sort(([,a], [,b]) => Math.abs(b) - Math.abs(a)) // Sort by absolute impact
                                        .map(([type, impact]) => {
                                            const percentage = reportData.totalImpact !== 0 
                                                ? ((Math.abs(impact) / Math.abs(reportData.totalImpact)) * 100).toFixed(1)
                                                : '0.0';
                                            return (
                                                <tr key={type} className="border-b hover:bg-gray-50">
                                                    <td className="px-6 py-4 font-semibold">{type}</td>
                                                    <td className="px-6 py-4">
                                                        <ImpactDisplay impact={impact} />
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            impact >= 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                                                        }`}>
                                                            {impact >= 0 ? 'Cost Increase' : 'Cost Decrease'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 font-medium">{percentage}%</td>
                                                </tr>
                                            );
                                        })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};


const AnnualPurchaseValueEstimationTab = ({ bomData, importCostsData }) => {
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedModel, setSelectedModel] = useState('All');
    const [estimationData, setEstimationData] = useState([]);
    const [volumes, setVolumes] = useState({});
    const [isGenerating, setIsGenerating] = useState(false);

    const models = ['All', ...new Set(bomData.map(d => d.model))];

    const handleGenerateEstimation = useCallback(async () => {
        setIsGenerating(true);
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate processing

        // 1. Create a map of the latest costs for each part from bomData
        const latestPartCosts = new Map();
        bomData
            .sort((a, b) => new Date(b.effectiveDate) - new Date(a.effectiveDate))
            .forEach(part => {
                if (!latestPartCosts.has(part.partNumber)) {
                    latestPartCosts.set(part.partNumber, part);
                }
            });

        // 2. Create a lookup map for import costs
        const importCostMap = new Map();
        importCostsData.forEach(cost => {
            const key = `${cost.model}-${cost.partName}`;
            const totalImportCost = (cost.freight || 0) + (cost.duty || 0) + (cost.insurance || 0);
            // This assumes the cost is per unit/shipment of one. A more complex app might need quantity data.
            importCostMap.set(key, totalImportCost);
        });

        // 3. Filter parts by selected model and year
        const filteredParts = Array.from(latestPartCosts.values()).filter(part => {
            const partYear = new Date(part.effectiveDate).getFullYear();
            const modelMatch = selectedModel === 'All' || part.model === selectedModel;
            // We'll consider all latest parts up to the selected year for the estimation
            return modelMatch && partYear <= selectedYear;
        });

        // 4. Calculate estimation
        const finalData = filteredParts.map(part => {
            const key = `${part.model}-${part.partName}`;
            const baseCost = part.newCost || 0;
            const importCost = importCostMap.get(key) || 0; // Default to 0 if no import cost found
            const landedCost = baseCost + importCost;
            const annualVolume = volumes[part.partNumber] || 1000; // Default volume is 1000
            const annualValue = landedCost * annualVolume;

            return {
                ...part,
                baseCost,
                importCost,
                landedCost,
                annualVolume,
                annualValue,
            };
        });

        setEstimationData(finalData);
        setIsGenerating(false);
    }, [selectedYear, selectedModel, bomData, importCostsData, volumes]);

    const handleVolumeChange = (partNumber, value) => {
        const newVolume = parseInt(value, 10);
        if (isNaN(newVolume) || newVolume < 0) return;
        setVolumes(prev => ({ ...prev, [partNumber]: newVolume }));
    };

    const totalEstimatedValue = estimationData.reduce((sum, item) => sum + item.annualValue, 0);

    useEffect(() => {
        handleGenerateEstimation();
    }, [handleGenerateEstimation]);

    return (
        <div className="p-4 md:p-6">
            <h1 className="text-2xl font-semibold text-gray-900 mb-6">Annual Purchase Value Estimation</h1>

            {/* Controls */}
            <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
                <div className="flex flex-col sm:flex-row gap-4 items-center flex-wrap mb-4">
                    <div>
                        <label className="text-xs font-medium text-gray-500">Estimation Year</label>
                        <input
                            type="number"
                            value={selectedYear}
                            onChange={e => setSelectedYear(Number(e.target.value))}
                            className="border-gray-300 rounded-md w-full sm:w-auto p-2 mt-1"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-gray-500">Filter by Model</label>
                        <select
                            value={selectedModel}
                            onChange={e => setSelectedModel(e.target.value)}
                            className="border-gray-300 rounded-md w-full sm:w-auto p-2 mt-1"
                        >
                            <option value="All">All Models</option>
                            {models.slice(1).map(m => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <button
                    onClick={handleGenerateEstimation}
                    disabled={isGenerating}
                    className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 disabled:bg-blue-400"
                >
                    <Settings2 size={16} className={isGenerating ? 'animate-spin' : ''} />
                    {isGenerating ? 'Generating...' : 'Generate Estimation'}
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500">
                    <h3 className="text-sm font-medium text-gray-500">Total Estimated Purchase Value</h3>
                    <p className="text-2xl font-bold text-gray-900">₹{totalEstimatedValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
                    <h3 className="text-sm font-medium text-gray-500">Total Base Cost Value</h3>
                    <p className="text-2xl font-bold text-gray-900">₹{estimationData.reduce((sum, i) => sum + (i.baseCost * i.annualVolume), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
                 <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-yellow-500">
                    <h3 className="text-sm font-medium text-gray-500">Total Import Cost Value</h3>
                    <p className="text-2xl font-bold text-gray-900">₹{estimationData.reduce((sum, i) => sum + (i.importCost * i.annualVolume), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
            </div>

            {/* Estimation Table */}
            <div className="bg-white rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b">
                    <h2 className="text-lg font-semibold">Estimation Details for {selectedYear} ({selectedModel} Model)</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1200px]">
                        <thead className="bg-gray-200">
                            <tr>
                                {['Model', 'Part Number', 'Part Name', 'Supplier', 'Base Cost', 'Import Cost', 'Landed Cost', 'Annual Volume', 'Est. Annual Value'].map(h => (
                                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {estimationData.map(item => (
                                <tr key={item.partNumber} className="border-b hover:bg-gray-50">
                                    <td className="px-4 py-3 text-sm font-semibold">{item.model}</td>
                                    <td className="px-4 py-3 text-sm font-mono text-gray-600">{item.partNumber}</td>
                                    <td className="px-4 py-3 text-sm">{item.partName}</td>
                                    <td className="px-4 py-3 text-sm text-gray-500">{item.supplier}</td>
                                    <td className="px-8 py-3 text-sm text-left">₹{item.baseCost.toFixed(2)}</td>
                                    <td className="px-8 py-3 text-sm text-left">₹{item.importCost.toFixed(2)}</td>
                                    <td className="px-8 py-3 text-sm font-bold text-left">₹{item.landedCost.toFixed(2)}</td>
                                    <td className="px-8 py-3 text-sm" style={{width: '150px'}}>
                                        <input 
                                          type="number"
                                          value={volumes[item.partNumber] || 1000}
                                          onChange={(e) => handleVolumeChange(item.partNumber, e.target.value)}
                                          className="w-full p-1 border-gray-300 rounded-md text-left"
                                        />
                                    </td>
                                    <td className="px-4 py-3 text-sm font-bold text-blue-700 text-left">₹{item.annualValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};


// === UPDATED MAIN COMPONENT 
const MaterialCostDashboard = () => {
    const [materialActiveTab, setMaterialActiveTab] = useState('bom-changes');
    const [bomData, setBomData] = useState([]);
    const [importCostsData, setImportCostsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Get token before making requests
            const token = localStorage.getItem('token');
            
            if (!token) {
                throw new Error('No authentication token found');
            }

            // Create headers object
            const headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            };

            // Fetch both datasets in parallel with headers
            const [bomResponse, importCostsResponse] = await Promise.all([
                fetch(`${API_BASE_URL}/bom-changes/all`, {
                    method: 'GET',
                    headers: headers
                }),
                fetch(`${API_BASE_URL}/import-costs/all`, {
                    method: 'GET',
                    headers: headers
                })
            ]);

            if (!bomResponse.ok) {
                if (bomResponse.status === 401) {
                    throw new Error('Authentication failed. Please login again.');
                }
                throw new Error('Could not fetch initial BOM data.');
            }
            
            if (!importCostsResponse.ok) {
                if (importCostsResponse.status === 401) {
                    throw new Error('Authentication failed. Please login again.');
                }
                throw new Error('Could not fetch initial Import Cost data.');
            }

            const bomJson = await bomResponse.json();
            const importCostsJson = await importCostsResponse.json();

            setBomData(bomJson);
            setImportCostsData(importCostsJson);

        } catch (err) {
            setError(err.message);
            console.error(err);
            
            // If authentication error, you might want to redirect to login
            if (err.message.includes('Authentication failed')) {
                localStorage.removeItem('token');
                // Redirect to login page or show login modal
                // window.location.href = '/login';
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const tabs = [
        { 
            id: 'bom-changes', 
            label: 'BOM Changes', 
            icon: FileText, 
            component: <BOMChangesTab bomData={bomData} setBomData={setBomData} loading={loading} error={error} /> 
        },
        { 
            id: 'import-costs', 
            label: 'Import Costs', 
            icon: Ship, 
            component: <ImportCostsTab /> 
        },
        { 
            id: 'model-summary', 
            label: 'Model Summary', 
            icon: Car, 
            component: <ModelSummaryTab bomData={bomData} /> 
        },
        { 
            id: 'impact-summary', 
            label: 'Impact Summary', 
            icon: BarChart3, 
            component: <ImpactSummaryTab bomData={bomData} /> 
        },
        // --- NEW TAB ADDED HERE ---
        {
            id: 'apv-estimation',
            label: 'APV Estimation',
            icon: IndianRupeeIcon,
            component: <AnnualPurchaseValueEstimationTab bomData={bomData} importCostsData={importCostsData} />
        }
    ];

    const activeComponent = tabs.find(tab => tab.id === materialActiveTab)?.component;

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Enhanced Navigation */}
           {/* --- NEW, IMPROVED NAVIGATION BLOCK --- */}
<div className="bg-white shadow-sm border-b border-gray-200">
    <div className="px-4 py-3">
        <h1 className="text-xl font-semibold text-gray-900 mb-4">Material Cost Management System</h1>
        {/* This container ensures the tabs stay grouped together */}
        <div className="inline-flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                    <button
                        key={tab.id}
                        onClick={() => setMaterialActiveTab(tab.id)}
                        className={`flex items-center space-x-2 py-2 px-4 rounded-md font-medium text-sm transition-all duration-200 flex-shrink-0 ${
                            materialActiveTab === tab.id
                                ? 'bg-blue-600 text-white shadow'
                                : 'text-gray-600 hover:bg-white'
                        }`}
                    >
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                    </button>
                );
            })}
        </div>
    </div>
</div>
            {/* Main Content */}
            <div className="transition-all duration-300">
                {loading ? ( // <-- MODIFIED loading check
                    <LoadingSpinner />
                ) : error ? (
                    <ErrorMessage message={error} />
                ) : (
                    activeComponent
                )}
            </div>
        </div>
    );
};

  function Localization() {
  const [localizationData, setLocalizationData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from API
  useEffect(() => {
    const fetchLocalizationData = async () => {
      try {
        setLoading(true);
const token = localStorage.getItem('token');
const response = await fetch('http://localhost:8080/api/milestones', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}` // Add this line
  }
});
if (!response.ok) {
  throw new Error(`HTTP error! status: ${response.status}`);
}
        
        const data = await response.json();
        
        // Transform the data to match your component structure
        const transformedData = data.map(item => ({
          id: item.id,
          component: item.projectName, // Map projectName to component
          Units: item.projectQuantity || 0, // Use projectQuantity for Units
          current: item.currentPercent || 0, // currentPercent
          target: item.targetPercent || 0, // targetPercent
          savings: item.estimatedSavings || 0, // estimatedSavings
          status: item.costReductionStatus || 'Pending' // costReductionStatus
        }));
        
        setLocalizationData(transformedData);
      } catch (err) {
        console.error('Error fetching localization data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLocalizationData();
  }, []);

  // Calculate metrics from the fetched data
  const calculateMetrics = () => {
    if (!localizationData.length) return { totalSavings: 0, avgTarget: 0, activeProjects: 0 };
    
    const totalSavings = localizationData.reduce((sum, item) => sum + (item.savings || 0), 0);
    const avgTarget = localizationData.reduce((sum, item) => sum + (item.target || 0), 0) / localizationData.length;
    const activeProjects = localizationData.filter(item => 
      item.status === 'In Progress' || item.status === 'Achieved'
    ).length;
    
    return { totalSavings, avgTarget, activeProjects };
  };

  const { totalSavings, avgTarget, activeProjects } = calculateMetrics();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-600">Loading localization data...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-red-600">Error loading data: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
       
        <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">
          Generate Savings Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          title="Total Savings YTD" 
          value={`₹${totalSavings.toLocaleString()}`} 
          change={-15.2} 
          icon={DollarSign} 
          color="green" 
        />
        <MetricCard 
          title="Avg Localization Target" 
          value={`${avgTarget.toFixed(1)}%`} 
          change={8.5} 
          icon={CheckCircle} 
          color="blue" 
        />
        <MetricCard 
          title="Active Projects" 
          value={activeProjects.toString()} 
          change={20.0} 
          icon={Package} 
          color="orange" 
        />
      </div>

      <DataTable
        title="Localization Progress"
        data={localizationData}
        columns={[
          { key: 'component', header: 'Project Name' },
          { key: 'Units', header: 'Quantity', render: (val) => val?.toLocaleString() || '0' },
          { key: 'current', header: 'Current %', render: (val) => `${val || 0}%` },
          { key: 'target', header: 'Target %', render: (val) => `${val || 0}%` },
          { key: 'savings', header: 'Est. Savings', render: (val) => `₹${(val || 0).toLocaleString()}` },
          {
            key: 'status',
            header: 'status',
            render: (val) => (
              <span className={`px-2 py-1 rounded-full text-xs ${
                val === 'Achieved' ? 'bg-green-100 text-green-800' :
                val === 'In Progress' ? 'bg-blue-100 text-blue-800' : 
                'bg-yellow-100 text-yellow-800'
              }`}>
                {val || 'Pending'}
              </span>
            )
          }
        ]}
      />

      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost reduction Progress Chart</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={localizationData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="component" />
            <YAxis />
            <Tooltip 
              formatter={(value, name) => {
                if (name === 'Current %' || name === 'Target %') {
                  return [`${value}%`, name];
                }
                return [value, name];
              }}
            />
            <Legend />
            <Bar dataKey="current" fill="#8884d8" name="Current %" />
            <Bar dataKey="target" fill="#82ca9d" name="Target %" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const renderSuppliers = () => {
  const supplierData = [
    { name: 'Supplier A', contact: 'John Doe', email: 'john@example.com', phone: '123-456-7890', rating: 4.5 },
    { name: 'Supplier B', contact: 'Jane Smith', email: 'jane@example.com', phone: '987-654-3210', rating: 4.0 },
    { name: 'Supplier C', contact: 'Alice Johnson', email: 'alice@example.com', phone: '555-123-4567', rating: 3.8 },
    { name: 'Supplier D', contact: 'Bob Brown', email: 'bob@example.com', phone: '444-987-6543', rating: 4.2 }
  ];

  const columns = [
    { key: 'name', header: 'Supplier Name' },
    { key: 'contact', header: 'Contact Person' },
    { key: 'email', header: 'Email' },
    { key: 'phone', header: 'Phone Number' },
    {
      key: 'rating',
      header: 'Rating',
      render: (value) => <span className="text-yellow-600 font-semibold">{value} ★</span>
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Supplier Management</h2>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
          onClick={() => alert('Open supplier creation form')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Supplier
        </button>
      </div>

      <DataTable title="Supplier List" data={supplierData} columns={columns} />
    </div>
  );
};

  const Sidebar = () => (
    <>
      {/* Mobile backdrop */}
      {mobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transition-all duration-300 ${
        sidebarCollapsed ? 'w-16' : 'w-74'
      } ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        
        {/* Logo section */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          {!sidebarCollapsed && (
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center">
                <img src="/Assets/kialogo.png" alt="Kia Logo" className="h-35 w-auto" />
              </div>
              <div>
        
                <h2 className="text-lg font-bold text-gray-900">Kia CostEdge</h2>
                <p className="text-xs text-gray-500 ">Analytics Dashboard</p>
              </div>
            </div>
          )}
          
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 rounded-md hover:bg-gray-100 hidden lg:block"
          >
            <ChevronLeft className={`w-4 h-4 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
          </button>
          
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="p-1.5 rounded-md hover:bg-gray-100 lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.tab;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.tab)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                  isActive 
                    ? 'bg-blue-100 text-gray-700 border-r-2 border-gray-900' 
                    : 'text-gray-700 hover:bg-gray-200'
                }`}
                title={sidebarCollapsed ? item.label : ''}
              >
                <Icon
  className={`${
    sidebarCollapsed ? 'w-7 h-7' : 'w-5 h-5'
  } ${isActive ? 'text-orange-500' : 'text-gray-500'} transition-all duration-200`}
/>
                {!sidebarCollapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </button>
              
            );
            
          })}
        </nav>

       {/* User section */}
{!sidebarCollapsed && (
  <div className="border-t border-gray-200 p-4">
    <div className="flex items-center space-x-3">
      {/* Optional Avatar */}
      <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-white font-bold">
        M
      </div>

      {/* Name & Role */}
      <div className="flex flex-col">
        <p className="text-sm font-semibold text-gray-900 truncate">DATA ANALYST</p>
        <p className="text-xs text-gray-500">Role</p>
      </div>
    </div>

    {/* Logout Button */}
    <button
      onClick={() => {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        window.location.href = "/login";
      }}
      className="mt-4 w-full flex items-center justify-center space-x-2 bg-red-500 text-white text-sm py-2 px-3 rounded-md hover:bg-red-600 transition"
    >
      <LogOut className="w-4 h-4" />
      <span>Logout</span>
    </button>
  </div>
)}

      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-400">
      <Sidebar />
      
      {/* Main content */}
      <div className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'}`}>
        {/* Header */}
        <div className="bg-black shadow-sm border-b sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setMobileSidebarOpen(true)}
                  className="p-2 rounded-md hover:bg-gray-100 lg:hidden"
                >
                  <Menu className="w-5 h-5" />
                </button>
                
                <div>
                  <h1 className="text-xl font-semibold text-white">
                    {sidebarItems.find(item => item.tab === activeTab)?.label || 'Dashboard'}
                  </h1>
                  <p className="text-sm text-gray-200">
                    {activeTab === 'overview' && 'Cost management overview and analytics'}
                    {activeTab === 'projects' && 'Project costing analysis and tracking'}
                    {activeTab === 'materials' && 'Material cost management and pricing'}
                    {activeTab === 'Cost reduction' && 'Reduction progress and savings'}
                    {activeTab === 'reports' && 'Generate and manage reports'}
                    {activeTab === 'suppliers' && 'Supplier management and performance'}
                  </p>
                  
                </div>
              </div>
              {/* Logout Button */}
                <button
                  onClick={() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("username");
                    localStorage.removeItem("role");
                    window.location.href = "/login";
                  }}
                  className="flex items-center space-x-2 bg-red-500 text-white text-sm py-2 px-3 rounded-md hover:bg-red-600 shadow-md"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>

            </div>
          </div>
        </div>

        {/* Page content */}
        <div className="p-4 sm:p-6 lg:p-8">
          {activeTab === 'overview' && <Overview />}
          {activeTab === 'Supplier management and performance' && renderSuppliers()}
          {activeTab === 'projects' && <Projects />}
          {activeTab === 'materials' && <MaterialCostDashboard />}
          {activeTab === 'localization' && <Localization />}
          {activeTab === 'reports' && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Report Generation Center</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="border rounded-lg p-4 hover:shadow-md cursor-pointer">
                  <h3 className="font-semibold mb-2">Monthly Cost Analysis</h3>
                  <p className="text-gray-600 text-sm mb-4">Comprehensive monthly cost breakdown and variance analysis</p>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
                    Generate Report
                  </button>
                </div>
                <div className="border rounded-lg p-4 hover:shadow-md cursor-pointer">
                  <h3 className="font-semibold mb-2">BOM Change Impact</h3>
                  <p className="text-gray-600 text-sm mb-4">Bill of Materials changes and their financial impact</p>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
                    Generate Report
                  </button>
                </div>
                <div className="border rounded-lg p-4 hover:shadow-md cursor-pointer">
                  <h3 className="font-semibold mb-2">Localization Savings</h3>
                  <p className="text-gray-600 text-sm mb-4">Cost reduction through localization initiatives</p>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
                    Generate Report
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;