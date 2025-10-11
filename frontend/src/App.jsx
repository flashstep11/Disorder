import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Upload, TrendingUp, AlertTriangle, Users, Filter, Download, Search } from 'lucide-react';

const ChurnPredictionUI = () => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filterRisk, setFilterRisk] = useState('all');
  const [filterRegion, setFilterRegion] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Simulate prediction results (in real app, this would call your Python backend)
  const simulatePrediction = (file) => {
    setLoading(true);
    
    setTimeout(() => {
      // Mock data - replace with actual API call to your Python backend
      const mockPredictions = {
        summary: {
          totalCustomers: 1000,
          avgChurnProb: 0.34,
          highRiskCount: 287,
          highRiskPercent: 28.7
        },
        customers: Array.from({ length: 100 }, (_, i) => ({
          customerId: `CUST${String(i + 1).padStart(4, '0')}`,
          churnProbability: Math.random(),
          region: ['North', 'South', 'East', 'West'][Math.floor(Math.random() * 4)],
          product: ['Premium', 'Standard', 'Basic'][Math.floor(Math.random() * 3)],
          tenure: Math.floor(Math.random() * 60) + 1,
          monthlyCharges: Math.floor(Math.random() * 100) + 20,
          topReason: ['Poor Service', 'High Price', 'Competition', 'Technical Issues'][Math.floor(Math.random() * 4)]
        }))
      };
      
      setPredictions(mockPredictions);
      setLoading(false);
    }, 2000);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.name.endsWith('.csv')) {
      setUploadedFile(file);
      simulatePrediction(file);
    }
  };

  const filteredCustomers = useMemo(() => {
    if (!predictions) return [];
    
    return predictions.customers.filter(c => {
      const riskMatch = filterRisk === 'all' || 
        (filterRisk === 'high' && c.churnProbability > 0.7) ||
        (filterRisk === 'medium' && c.churnProbability >= 0.4 && c.churnProbability <= 0.7) ||
        (filterRisk === 'low' && c.churnProbability < 0.4);
      
      const regionMatch = filterRegion === 'all' || c.region === filterRegion;
      
      const searchMatch = searchQuery === '' || 
        c.customerId.toLowerCase().includes(searchQuery.toLowerCase());
      
      return riskMatch && regionMatch && searchMatch;
    });
  }, [predictions, filterRisk, filterRegion, searchQuery]);

  const topRiskyCustomers = useMemo(() => {
    if (!predictions) return [];
    return [...predictions.customers]
      .sort((a, b) => b.churnProbability - a.churnProbability)
      .slice(0, 10);
  }, [predictions]);

  const distributionData = useMemo(() => {
    if (!predictions) return [];
    
    const buckets = [
      { range: '0-20%', count: 0 },
      { range: '20-40%', count: 0 },
      { range: '40-60%', count: 0 },
      { range: '60-80%', count: 0 },
      { range: '80-100%', count: 0 }
    ];
    
    predictions.customers.forEach(c => {
      const prob = c.churnProbability * 100;
      if (prob < 20) buckets[0].count++;
      else if (prob < 40) buckets[1].count++;
      else if (prob < 60) buckets[2].count++;
      else if (prob < 80) buckets[3].count++;
      else buckets[4].count++;
    });
    
    return buckets;
  }, [predictions]);

  const reasonData = useMemo(() => {
    if (!predictions) return [];
    
    const reasons = {};
    predictions.customers.forEach(c => {
      reasons[c.topReason] = (reasons[c.topReason] || 0) + 1;
    });
    
    return Object.entries(reasons).map(([name, value]) => ({ name, value }));
  }, [predictions]);

  const regionData = useMemo(() => {
    if (!predictions) return [];
    
    const regions = {};
    predictions.customers.forEach(c => {
      if (c.churnProbability > 0.7) {
        regions[c.region] = (regions[c.region] || 0) + 1;
      }
    });
    
    return Object.entries(regions).map(([name, value]) => ({ name, value }));
  }, [predictions]);

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'];

  const exportResults = () => {
    const dataStr = JSON.stringify(predictions, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'churn_predictions.json';
    link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-2xl font-semibold text-slate-900">Churn Prediction Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">Analyze customer churn risk and take proactive action</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Upload Section */}
        {!predictions && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
            <Upload className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Upload Customer Dataset</h2>
            <p className="text-slate-600 mb-6">Upload a CSV file to generate churn predictions</p>
            <label className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition">
              <Upload className="w-5 h-5 mr-2" />
              Choose CSV File
              <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Running churn prediction model...</p>
          </div>
        )}

        {/* Results */}
        {predictions && !loading && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <Users className="w-8 h-8 text-blue-600" />
                  <div className="text-right">
                    <p className="text-sm text-slate-600">Total Customers</p>
                    <p className="text-2xl font-bold text-slate-900">{predictions.summary.totalCustomers}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                  <div className="text-right">
                    <p className="text-sm text-slate-600">Avg Churn Probability</p>
                    <p className="text-2xl font-bold text-slate-900">{(predictions.summary.avgChurnProb * 100).toFixed(1)}%</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                  <div className="text-right">
                    <p className="text-sm text-slate-600">High Risk Customers</p>
                    <p className="text-2xl font-bold text-slate-900">{predictions.summary.highRiskCount}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <Filter className="w-8 h-8 text-orange-600" />
                  <div className="text-right">
                    <p className="text-sm text-slate-600">High Risk %</p>
                    <p className="text-2xl font-bold text-slate-900">{predictions.summary.highRiskPercent.toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Distribution Chart */}
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Churn Probability Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={distributionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="range" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Reason Chart */}
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Top Churn Reasons</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={reasonData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => entry.name}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {reasonData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Region Risk Chart */}
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">High Risk by Region</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={regionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Bar dataKey="value" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Top 10 Risky Customers */}
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Top 10 Risky Customers</h3>
                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                  {topRiskyCustomers.map((customer, idx) => (
                    <div 
                      key={customer.customerId}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-slate-500">#{idx + 1}</span>
                        <span className="text-sm font-medium text-slate-900">{customer.customerId}</span>
                      </div>
                      <span className={`text-sm font-semibold ${
                        customer.churnProbability > 0.7 ? 'text-red-600' : 'text-orange-600'
                      }`}>
                        {(customer.churnProbability * 100).toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by Customer ID..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <select
                  value={filterRisk}
                  onChange={(e) => setFilterRisk(e.target.value)}
                  className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Risk Levels</option>
                  <option value="high">High Risk (&gt;70%)</option>
                  <option value="medium">Medium Risk (40-70%)</option>
                  <option value="low">Low Risk (&lt;40%)</option>
                </select>

                <select
                  value={filterRegion}
                  onChange={(e) => setFilterRegion(e.target.value)}
                  className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Regions</option>
                  <option value="North">North</option>
                  <option value="South">South</option>
                  <option value="East">East</option>
                  <option value="West">West</option>
                </select>

                <button
                  onClick={exportResults}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  <Download className="w-5 h-5" />
                  Export JSON
                </button>
              </div>

              {/* Customer Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Customer ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Churn Risk</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Region</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Product</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Top Reason</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredCustomers.slice(0, 20).map((customer) => (
                      <tr key={customer.customerId} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{customer.customerId}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-slate-200 rounded-full h-2 max-w-[100px]">
                              <div
                                className={`h-2 rounded-full ${
                                  customer.churnProbability > 0.7 ? 'bg-red-600' :
                                  customer.churnProbability > 0.4 ? 'bg-orange-500' : 'bg-green-500'
                                }`}
                                style={{ width: `${customer.churnProbability * 100}%` }}
                              />
                            </div>
                            <span className="text-sm font-semibold text-slate-900">
                              {(customer.churnProbability * 100).toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-700">{customer.region}</td>
                        <td className="px-4 py-3 text-sm text-slate-700">{customer.product}</td>
                        <td className="px-4 py-3 text-sm text-slate-700">{customer.topReason}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setSelectedCustomer(customer)}
                            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-sm text-slate-600 mt-4">
                Showing {Math.min(filteredCustomers.length, 20)} of {filteredCustomers.length} customers
              </p>
            </div>
          </div>
        )}

        {/* Customer Detail Modal */}
        {selectedCustomer && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedCustomer(null)}>
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-8" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Customer Details</h3>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Customer ID</p>
                  <p className="text-lg font-semibold text-slate-900">{selectedCustomer.customerId}</p>
                </div>
                
                <div>
                  <p className="text-sm text-slate-600 mb-1">Churn Probability</p>
                  <p className={`text-lg font-semibold ${
                    selectedCustomer.churnProbability > 0.7 ? 'text-red-600' : 
                    selectedCustomer.churnProbability > 0.4 ? 'text-orange-600' : 'text-green-600'
                  }`}>
                    {(selectedCustomer.churnProbability * 100).toFixed(1)}%
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-600 mb-1">Region</p>
                  <p className="text-lg font-semibold text-slate-900">{selectedCustomer.region}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-600 mb-1">Product</p>
                  <p className="text-lg font-semibold text-slate-900">{selectedCustomer.product}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-600 mb-1">Tenure (months)</p>
                  <p className="text-lg font-semibold text-slate-900">{selectedCustomer.tenure}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-600 mb-1">Monthly Charges</p>
                  <p className="text-lg font-semibold text-slate-900">${selectedCustomer.monthlyCharges}</p>
                </div>

                <div className="col-span-2">
                  <p className="text-sm text-slate-600 mb-1">Top Churn Reason</p>
                  <p className="text-lg font-semibold text-slate-900">{selectedCustomer.topReason}</p>
                </div>
              </div>

              <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">Recommended Actions</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  {selectedCustomer.churnProbability > 0.7 && (
                    <>
                      <li>• Immediate outreach by account manager</li>
                      <li>• Offer personalized retention incentive</li>
                      <li>• Schedule satisfaction survey call</li>
                    </>
                  )}
                  {selectedCustomer.churnProbability > 0.4 && selectedCustomer.churnProbability <= 0.7 && (
                    <>
                      <li>• Send targeted engagement campaign</li>
                      <li>• Review service quality metrics</li>
                      <li>• Consider upgrade or cross-sell opportunity</li>
                    </>
                  )}
                  {selectedCustomer.churnProbability <= 0.4 && (
                    <>
                      <li>• Monitor satisfaction levels regularly</li>
                      <li>• Encourage referrals and upsells</li>
                      <li>• Maintain current service level</li>
                    </>
                  )}
                </ul>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="mt-6 w-full px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChurnPredictionUI;