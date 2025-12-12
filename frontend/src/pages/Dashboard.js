import React from 'react';
import { 
  FaUsers, 
  FaMoneyBillWave, 
  FaChartLine, 
  FaRegMoneyBillAlt 
} from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = ({ user }) => {
  // Mock data for dashboard statistics
  const stats = [
    { title: 'Total Groups', value: '20', change: '+2', icon: <FaUsers />, color: '#3498db' },
    { title: 'Total Members', value: '485', change: '+15', icon: <FaUsers />, color: '#2ecc71' },
    { title: 'Total Savings', value: '12,450,000 MGA', change: '+8.2%', icon: <FaRegMoneyBillAlt />, color: '#9b59b6' },
    { title: 'Active Loans', value: '3,200,000 MGA', change: '+12%', icon: <FaMoneyBillWave />, color: '#e74c3c' }
  ];

  // Mock data for chart
  const chartData = [
    { name: 'Jan', savings: 4000, loans: 2400 },
    { name: 'Feb', savings: 3000, loans: 1398 },
    { name: 'Mar', savings: 2000, loans: 9800 },
    { name: 'Apr', savings: 2780, loans: 3908 },
    { name: 'May', savings: 1890, loans: 4800 },
    { name: 'Jun', savings: 2390, loans: 3800 }
  ];

  return (
    <div className="dashboard">
      <h1 className="card-title">Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="dashboard-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="d-flex justify-between align-center">
              <div>
                <div className="stat-title">{stat.title}</div>
                <div className="stat-value">{stat.value}</div>
                <div className={`stat-change ${stat.change.startsWith('+') ? 'positive' : 'negative'}`}>
                  {stat.change} from last month
                </div>
              </div>
              <div 
                style={{ 
                  backgroundColor: stat.color + '20', 
                  width: '50px', 
                  height: '50px', 
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <span style={{ color: stat.color, fontSize: '1.5rem' }}>
                  {stat.icon}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="card">
        <h2 className="card-title">Savings & Loans Overview</h2>
        <div style={{ width: '100%', height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="savings" fill="#3498db" name="Savings (MGA)" />
              <Bar dataKey="loans" fill="#e74c3c" name="Loans (MGA)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="card-title">Recent Activity</h2>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Group</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Raviro Rakoto</td>
                <td>Finoana Savings</td>
                <td>Deposit</td>
                <td>50,000 MGA</td>
                <td>Today, 10:30 AM</td>
              </tr>
              <tr>
                <td>Maria Andriamalala</td>
                <td>Famantarana Group</td>
                <td>Loan Repayment</td>
                <td>125,000 MGA</td>
                <td>Today, 9:15 AM</td>
              </tr>
              <tr>
                <td>Jean Claude</td>
                <td>Asa Mihaja</td>
                <td>Withdrawal</td>
                <td>30,000 MGA</td>
                <td>Yesterday, 2:45 PM</td>
              </tr>
              <tr>
                <td>Faiza Razafimahefa</td>
                <td>Famantarana Group</td>
                <td>Loan Disbursement</td>
                <td>200,000 MGA</td>
                <td>Yesterday, 11:20 AM</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;