import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Upload, TrendingUp, AlertTriangle, Users, Filter, Download, Search, ChevronDown, ChevronUp, Info } from 'lucide-react';

const ChurnPredictionUI = () => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filterRisk, setFilterRisk] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [sortBy, setSortBy] = useState('churn_probability');
  const [sortOrder, setSortOrder] = useState('desc');

  // Handle JSON file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file && file.name.endsWith('.json')) {
      setUploadedFile(file);
      setLoading(true);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const jsonData = JSON.parse(event.target.result);
          
          const totalCustomers = jsonData.length;
          const avgChurnProb = jsonData.reduce((sum, c) => sum + c.churn_probability, 0) / totalCustomers;
          const highRiskCount = jsonData.filter(c => c.churn_probability > 0.7).length;
          const moderateRiskCount = jsonData.filter(c => c.churn_probability >= 0.4 && c.churn_probability <= 0.7).length;
          const lowRiskCount = jsonData.filter(c => c.churn_probability < 0.4).length;
          
          setPredictions({
            summary: {
              totalCustomers,
              avgChurnProb,
              highRiskCount,
              moderateRiskCount,
              lowRiskCount,
              highRiskPercent: (highRiskCount / totalCustomers) * 100
            },
            customers: jsonData
          });
          setLoading(false);
        } catch (error) {
          console.error('Error parsing JSON:', error);
          alert('Error loading file. Please ensure it is a valid JSON file.');
          setLoading(false);
        }
      };
      reader.readAsText(file);
    } else {
      alert('Please upload a JSON file');
    }
  };

  const filteredCustomers = useMemo(() => {
    if (!predictions) return [];
    
    let filtered = predictions.customers.filter(c => {
      const riskMatch = filterRisk === 'all' || 
        (filterRisk === 'high' && c.risk_level === 'HIGH') ||
        (filterRisk === 'moderate' && c.risk_level === 'MODERATE') ||
        (filterRisk === 'low' && c.risk_level === 'LOW');
      
      const searchMatch = searchQuery === '' || 
        c.customer_id.toString().toLowerCase().includes(searchQuery.toLowerCase());
      
      return riskMatch && searchMatch;
    });

    filtered.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      
      if (sortBy === 'customer_id') {
        aVal = parseInt(aVal);
        bVal = parseInt(bVal);
      }
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    return filtered;
  }, [predictions, filterRisk, searchQuery, sortBy, sortOrder]);

  const topRiskyCustomers = useMemo(() => {
    if (!predictions) return [];
    return [...predictions.customers]
      .sort((a, b) => b.churn_probability - a.churn_probability)
      .slice(0, 10);
  }, [predictions]);

  const distributionData = useMemo(() => {
    if (!predictions) return [];
    
    const buckets = [
      { range: '0-20%', count: 0, fill: '#22c55e' },
      { range: '20-40%', count: 0, fill: '#84cc16' },
      { range: '40-60%', count: 0, fill: '#eab308' },
      { range: '60-80%', count: 0, fill: '#f97316' },
      { range: '80-100%', count: 0, fill: '#ef4444' }
    ];
    
    predictions.customers.forEach(c => {
      const prob = c.churn_probability * 100;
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
      if (c.feature_contributions && c.feature_contributions.length > 0) {
        const topFeature = c.feature_contributions[0];
        const reason = topFeature.feature.replace(/_/g, ' ');
        reasons[reason] = (reasons[reason] || 0) + 1;
      }
    });
    
    return Object.entries(reasons)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [predictions]);

  const riskLevelData = useMemo(() => {
    if (!predictions) return [];
    
    return [
      { name: 'High Risk', value: predictions.summary.highRiskCount, fill: '#ef4444' },
      { name: 'Moderate Risk', value: predictions.summary.moderateRiskCount, fill: '#f97316' },
      { name: 'Low Risk', value: predictions.summary.lowRiskCount, fill: '#22c55e' }
    ];
  }, [predictions]);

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
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-2xl font-semibold text-slate-900">Churn Prediction Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">Analyze customer churn risk and take proactive action</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {!predictions && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-12 text-center">
            <Upload className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Upload Prediction Results</h2>
            <p className="text-slate-600 mb-6">Upload a JSON file containing churn predictions</p>
            <label className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition">
              <Upload className="w-5 h-5 mr-2" />
              Choose JSON File
              <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-12 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Loading predictions...</p>
          </div>
        )}

        {predictions && !loading && (
          <div className="space-y-6">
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
                    <p className="text-sm text-slate-600">High Risk Percentage</p>
                    <p className="text-2xl font-bold text-slate-900">{predictions.summary.highRiskPercent.toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Churn Probability Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={distributionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="range" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Risk Level Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={riskLevelData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {riskLevelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Top Churn Risk Factors</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={reasonData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" stroke="#64748b" />
                    <YAxis dataKey="name" type="category" stroke="#64748b" width={120} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Top 10 Risky Customers</h3>
                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                  {topRiskyCustomers.map((customer, idx) => (
                    <div 
                      key={customer.customer_id}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-slate-500">#{idx + 1}</span>
                        <span className="text-sm font-medium text-slate-900">Customer {customer.customer_id}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-1 rounded ${
                          customer.risk_level === 'HIGH' ? 'bg-red-100 text-red-700' :
                          customer.risk_level === 'MODERATE' ? 'bg-orange-100 text-orange-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {customer.risk_level}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">
                          {(customer.churn_probability * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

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
                  <option value="high">High Risk</option>
                  <option value="moderate">Moderate Risk</option>
                  <option value="low">Low Risk</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="churn_probability">Sort by Churn Risk</option>
                  <option value="customer_id">Sort by Customer ID</option>
                  <option value="risk_level">Sort by Risk Level</option>
                </select>

                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                >
                  {sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                </button>

                <button
                  onClick={exportResults}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  <Download className="w-5 h-5" />
                  Export JSON
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Customer ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Churn Risk</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Risk Level</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Confidence</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Top Factor</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredCustomers.slice(0, 50).map((customer) => (
                      <tr key={customer.customer_id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-sm font-medium text-slate-900">Customer {customer.customer_id}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-slate-200 rounded-full h-2 max-w-[100px]">
                              <div
                                className={`h-2 rounded-full ${
                                  customer.risk_level === 'HIGH' ? 'bg-red-600' :
                                  customer.risk_level === 'MODERATE' ? 'bg-orange-500' : 'bg-green-500'
                                }`}
                                style={{ width: `${customer.churn_probability * 100}%` }}
                              />
                            </div>
                            <span className="text-sm font-semibold text-slate-900">
                              {(customer.churn_probability * 100).toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded font-medium ${
                            customer.risk_level === 'HIGH' ? 'bg-red-100 text-red-700' :
                            customer.risk_level === 'MODERATE' ? 'bg-orange-100 text-orange-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {customer.risk_level}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-700">
                          {customer.confidence_metrics?.confidence_level?.split(' - ')[0] || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-700">
                          {customer.feature_contributions?.[0]?.feature.replace(/_/g, ' ').substring(0, 20) || 'N/A'}...
                        </td>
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
                Showing {Math.min(filteredCustomers.length, 50)} of {filteredCustomers.length} customers
              </p>
            </div>
          </div>
        )}

        {selectedCustomer && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedCustomer(null)}>
            <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Customer Details</h3>
              
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Customer ID</p>
                  <p className="text-lg font-semibold text-slate-900">{selectedCustomer.customer_id}</p>
                </div>
                
                <div>
                  <p className="text-sm text-slate-600 mb-1">Churn Probability</p>
                  <p className={`text-lg font-semibold ${
                    selectedCustomer.risk_level === 'HIGH' ? 'text-red-600' : 
                    selectedCustomer.risk_level === 'MODERATE' ? 'text-orange-600' : 'text-green-600'
                  }`}>
                    {(selectedCustomer.churn_probability * 100).toFixed(1)}%
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-600 mb-1">Risk Level</p>
                  <span className={`inline-block text-sm px-3 py-1 rounded font-medium ${
                    selectedCustomer.risk_level === 'HIGH' ? 'bg-red-100 text-red-700' :
                    selectedCustomer.risk_level === 'MODERATE' ? 'bg-orange-100 text-orange-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {selectedCustomer.risk_level}
                  </span>
                </div>

                <div>
                  <p className="text-sm text-slate-600 mb-1">Confidence Level</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {selectedCustomer.confidence_metrics?.confidence_level || 'N/A'}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <Info className="w-5 h-5" />
                  AI Reasoning
                </h4>
                <p className="text-slate-700 bg-slate-50 p-4 rounded-lg">
                  {selectedCustomer.reasoning}
                </p>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-slate-900 mb-3">Top Feature Contributions</h4>
                <div className="space-y-2">
                  {selectedCustomer.feature_contributions?.slice(0, 10).map((feature, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-900">
                          {feature.feature.replace(/_/g, ' ')}
                        </p>
                        <p className="text-xs text-slate-600">Value: {feature.feature_value}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs px-2 py-1 rounded ${
                          feature.impact === 'increases risk' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {feature.impact}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">
                          {feature.shap_value > 0 ? '+' : ''}{feature.shap_value.toFixed(4)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg mb-6">
                <h4 className="font-semibold text-blue-900 mb-2">Retention Recommendations</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  {selectedCustomer.retention_recommendations?.map((rec, idx) => (
                    <li key={idx}>• {rec}</li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="w-full px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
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