import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Users, TrendingUp, UserCheck, UserX } from 'lucide-react';
import type { Student } from './StudentManagement';

interface AnalyticsProps {
    students: Student[];
}

const Analytics = ({ students }: AnalyticsProps) => {
    // 1. Students per Grade
    const gradeData = students.reduce((acc, student) => {
        const grade = student.grade || 'Unknown';
        acc[grade] = (acc[grade] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const barChartData = Object.keys(gradeData).map(grade => ({
        name: grade,
        students: gradeData[grade]
    }));

    // 2. Active vs Inactive (Status)
    const statusData = students.reduce((acc, student) => {
        const status = student.status || 'Active';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const pieChartData = [
        { name: 'Active', value: statusData['Active'] || 0, color: '#10B981' },
        { name: 'Paused', value: statusData['Paused'] || 0, color: '#F59E0B' },
        { name: 'Inactive', value: statusData['Inactive'] || 0, color: '#EF4444' },
    ].filter(d => d.value > 0);

    // 3. Mock Enrollment Trends (Last 6 months)
    const lineChartData = [
        { name: 'Jun', students: 45 },
        { name: 'Jul', students: 52 },
        { name: 'Aug', students: 48 },
        { name: 'Sep', students: 61 },
        { name: 'Oct', students: 55 },
        { name: 'Nov', students: students.length }, // Current total
    ];

    const totalStudents = students.length;
    const activeStudents = statusData['Active'] || 0;
    const inactiveStudents = (statusData['Paused'] || 0) + (statusData['Inactive'] || 0);

    return (
        <div className="p-8">
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900">Student Analytics</h2>
                <p className="text-gray-500 mt-1">Comprehensive analysis of student enrollment and demographics.</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center gap-4">
                    <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Total Students</p>
                        <p className="text-2xl font-bold text-gray-900">{totalStudents}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center gap-4">
                    <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                        <UserCheck size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Active Students</p>
                        <p className="text-2xl font-bold text-gray-900">{activeStudents}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center gap-4">
                    <div className="p-3 bg-red-100 text-red-600 rounded-lg">
                        <UserX size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Inactive/Paused</p>
                        <p className="text-2xl font-bold text-gray-900">{inactiveStudents}</p>
                    </div>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bar Chart: Students per Grade */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-6">Students per Grade</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barChartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    cursor={{ fill: '#F3F4F6' }}
                                />
                                <Bar dataKey="students" fill="#6366F1" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Line Chart: Enrollment Trends */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                        <TrendingUp size={20} className="text-gray-400" />
                        Enrollment Trends (Last 6 Months)
                    </h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={lineChartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Line type="monotone" dataKey="students" stroke="#8B5CF6" strokeWidth={3} dot={{ r: 4, fill: '#8B5CF6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pie Chart: Student Status Distribution */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 lg:col-span-2">
                    <h3 className="text-lg font-semibold text-gray-900 mb-6">Student Status Distribution</h3>
                    <div className="h-80 flex justify-center">
                        <div style={{ width: '100%', height: '100%', maxWidth: 600 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieChartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={80}
                                        outerRadius={120}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieChartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
