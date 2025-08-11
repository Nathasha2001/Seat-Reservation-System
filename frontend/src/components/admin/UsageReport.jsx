import { useState, useEffect } from 'react';
import api from '../../utils/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function UsageReport() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError('Please select both start and end dates');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setError('Start date cannot be after end date');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await api.get('/reports/usage', {
        params: { startDate, endDate },
      });
      setReport(response.data);
    } catch (error) {
      console.error('Error fetching report:', error);
      setError('Failed to generate report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const setDateRange = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  };

  const clearReport = () => {
    setReport(null);
    setStartDate('');
    setEndDate('');
    setError('');
  };

  const generatePDF = () => {
    if (!report) return;

    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.setTextColor(59, 130, 246); // Primary blue color
    doc.text('Seat Reservation Usage Report', 20, 20);
    
    // Add subtitle
    doc.setFontSize(12);
    doc.setTextColor(107, 114, 128); // Gray color
    doc.text(`Report Period: ${new Date(report.dateRange.startDate).toLocaleDateString()} to ${new Date(report.dateRange.endDate).toLocaleDateString()}`, 20, 30);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 37);
    
    // Add summary section
    doc.setFontSize(16);
    doc.setTextColor(17, 24, 39); // Dark gray
    doc.text('Summary', 20, 55);
    
    // Summary table
    const summaryData = [
      ['Metric', 'Value'],
      ['Total Seats', report.totalSeats.toString()],
      ['Total Reservations', report.totalReservations.toString()],
      ['Usage Rate', `${report.usagePercentage}%`]
    ];
    
    autoTable(doc, {
      startY: 60,
      head: [['Metric', 'Value']],
      body: summaryData.slice(1),
      theme: 'grid',
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: 255,
        fontStyle: 'bold'
      },
      bodyStyles: {
        textColor: [17, 24, 39]
      },
      margin: { left: 20 }
    });
    
    // Add daily usage section
    if (Object.keys(report.usageByDate).length > 0) {
      doc.addPage();
      doc.setFontSize(16);
      doc.setTextColor(17, 24, 39);
      doc.text('Daily Usage Breakdown', 20, 20);
      
      // Prepare daily usage data
      const dailyData = Object.entries(report.usageByDate)
        .sort(([a], [b]) => new Date(a) - new Date(b))
        .map(([date, count]) => [
          new Date(date).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
          }),
          count.toString(),
          `${((count / report.totalSeats) * 100).toFixed(1)}%`
        ]);
      
      autoTable(doc, {
        startY: 30,
        head: [['Date', 'Reservations', 'Usage %']],
        body: dailyData,
        theme: 'grid',
        headStyles: {
          fillColor: [34, 197, 94], // Green color
          textColor: 255,
          fontStyle: 'bold'
        },
        bodyStyles: {
          textColor: [17, 24, 39]
        },
        margin: { left: 20 }
      });
    }
    
    // Add footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(156, 163, 175); // Light gray
      doc.text(`Page ${i} of ${pageCount}`, 20, doc.internal.pageSize.height - 10);
      doc.text('Seat Reservation System', doc.internal.pageSize.width - 20, doc.internal.pageSize.height - 10, { align: 'right' });
    }
    
    // Save the PDF
    const fileName = `seat-usage-report-${startDate}-to-${endDate}.pdf`;
    doc.save(fileName);
  };

  return (
    <div className="card mb-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">📊 Seat Usage Report</h2>
      
      {/* Report Form */}
      <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date *
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date *
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input-field"
              required
            />
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 mb-4">
          <button 
            type="button" 
            onClick={() => setDateRange(7)}
            className="btn-secondary text-sm"
          >
            Last 7 Days
          </button>
          <button 
            type="button" 
            onClick={() => setDateRange(30)}
            className="btn-secondary text-sm"
          >
            Last 30 Days
          </button>
          <button 
            type="button" 
            onClick={() => setDateRange(90)}
            className="btn-secondary text-sm"
          >
            Last 90 Days
          </button>
        </div>
        
        <div className="flex gap-2">
          <button 
            type="submit" 
            className="btn-primary"
            disabled={loading}
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
          {report && (
            <button 
              type="button" 
              onClick={clearReport}
              className="btn-secondary"
            >
              Clear Report
            </button>
          )}
        </div>
        
        {error && (
          <p className="mt-3 text-sm text-red-600">
            ❌ {error}
          </p>
        )}
      </form>

      {/* Report Display */}
      {report && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <span className="text-blue-600 text-xl">🪑</span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-blue-600">Total Seats</p>
                  <p className="text-2xl font-bold text-blue-800">{report.totalSeats}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <span className="text-green-600 text-xl">📅</span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-600">Total Reservations</p>
                  <p className="text-2xl font-bold text-green-800">{report.totalReservations}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <span className="text-purple-600 text-xl">📊</span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-purple-600">Usage Rate</p>
                  <p className="text-2xl font-bold text-purple-800">{report.usagePercentage}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Date Range Info */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-2">Report Period</h3>
            <p className="text-gray-600">
              {new Date(report.dateRange.startDate).toLocaleDateString()} to {new Date(report.dateRange.endDate).toLocaleDateString()}
            </p>
          </div>

          {/* Usage by Date */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-4">Daily Usage Breakdown</h3>
            {Object.keys(report.usageByDate).length === 0 ? (
              <p className="text-gray-500 text-center py-4">No reservations found for this period</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(report.usageByDate)
                  .sort(([a], [b]) => new Date(a) - new Date(b))
                  .map(([date, count]) => (
                    <div key={date} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-800">
                          {new Date(date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                        <p className="text-sm text-gray-600">
                          {count} seat{count !== 1 ? 's' : ''} booked
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                          {count}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Export Options */}
          <div className="bg-gradient-to-r from-primary-50 to-primary-100 border border-primary-200 rounded-lg p-6">
            <h3 className="font-semibold text-primary-800 mb-3 flex items-center">
              📤 Export Report
            </h3>
            <p className="text-sm text-primary-700 mb-4">
              Generate a professional PDF report with detailed analytics and charts
            </p>
            <div className="flex flex-wrap gap-3">
              <button 
                onClick={generatePDF}
                className="btn-primary flex items-center space-x-2 animate-slide-up"
              >
                <span className="text-xl">📄</span>
                <span>Export as PDF</span>
              </button>
              <button 
                onClick={() => {
                  const dataStr = JSON.stringify(report, null, 2);
                  const dataBlob = new Blob([dataStr], {type: 'application/json'});
                  const url = URL.createObjectURL(dataBlob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `seat-usage-report-${startDate}-to-${endDate}.json`;
                  link.click();
                }}
                className="btn-secondary text-sm"
              >
                Export as JSON
              </button>
              <button 
                onClick={() => {
                  const csvContent = [
                    'Date,Reservations',
                    ...Object.entries(report.usageByDate)
                      .sort(([a], [b]) => new Date(a) - new Date(b))
                      .map(([date, count]) => `${date},${count}`)
                  ].join('\n');
                  
                  const dataBlob = new Blob([csvContent], {type: 'text/csv'});
                  const url = URL.createObjectURL(dataBlob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `seat-usage-report-${startDate}-to-${endDate}.csv`;
                  link.click();
                }}
                className="btn-secondary text-sm"
              >
                Export as CSV
              </button>
            </div>
            <div className="mt-4 p-3 bg-primary-50 rounded-lg">
              <p className="text-xs text-primary-600">
                💡 <strong>PDF Report includes:</strong> Executive summary, daily usage breakdown, 
                usage statistics, and professional formatting suitable for presentations and reports.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsageReport; 