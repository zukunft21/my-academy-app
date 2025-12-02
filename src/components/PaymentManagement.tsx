import React, { useState, useEffect, useRef } from 'react';
import { Search, Filter, Plus, X, MoreVertical, DollarSign, Calendar, CreditCard, Edit, Trash2 } from 'lucide-react';

export interface Payment {
    id: number;
    studentName: string;
    amount: number;
    date: string;
    status: 'Paid' | 'Pending' | 'Overdue';
    method: 'Credit Card' | 'Bank Transfer' | 'Cash';
}

interface PaymentManagementProps {
    payments: Payment[];
    setPayments: React.Dispatch<React.SetStateAction<Payment[]>>;
    addActivity: (message: string) => void;
    user?: { role: string; studentNames?: string[] } | null;
}

const PaymentManagement = ({ payments, setPayments, addActivity, user }: PaymentManagementProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [newPayment, setNewPayment] = useState<Partial<Payment>>({ studentName: '', amount: 0, date: '', status: 'Pending', method: 'Credit Card' });
    const [editingId, setEditingId] = useState<number | null>(null);
    const [activeActionId, setActiveActionId] = useState<number | null>(null);
    const [filterStatus, setFilterStatus] = useState('All');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const actionMenuRef = useRef<HTMLDivElement>(null);
    const filterRef = useRef<HTMLDivElement>(null);

    // Close action menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionMenuRef.current && !actionMenuRef.current.contains(event.target as Node)) {
                setActiveActionId(null);
            }
            if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
                setIsFilterOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Filter payments based on search term and status
    const filteredPayments = payments.filter(payment => {
        const matchesSearch = (filterStatus === 'All' || payment.status === filterStatus) &&
            payment.studentName.toLowerCase().includes(searchTerm.toLowerCase());

        if (user?.role === 'parent' && user.studentNames?.length) {
            return matchesSearch && user.studentNames.some(name =>
                name.toLowerCase() === payment.studentName.toLowerCase()
            );
        }
        return matchesSearch;
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewPayment(prev => ({ ...prev, [name]: name === 'amount' ? Number(value) : value }));
    };

    const handleEditClick = (payment: Payment) => {
        setNewPayment({ ...payment });
        setEditingId(payment.id);
        setIsModalOpen(true);
        setActiveActionId(null);
    };

    const handleDeleteClick = (id: number) => {
        if (window.confirm('Are you sure you want to delete this payment record?')) {
            const paymentToDelete = payments.find(p => p.id === id);
            setPayments(payments.filter(p => p.id !== id));
            addActivity(`Deleted payment record for: ${paymentToDelete?.studentName}`);
        }
        setActiveActionId(null);
    };

    const handleAddNewClick = () => {
        setNewPayment({ studentName: '', amount: 0, date: new Date().toISOString().split('T')[0], status: 'Pending', method: 'Credit Card' });
        setEditingId(null);
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (editingId) {
            // Update existing payment
            setPayments(payments.map(p =>
                p.id === editingId
                    ? { ...p, ...newPayment } as Payment
                    : p
            ));
            addActivity(`Updated payment for: ${newPayment.studentName}`);
        } else {
            // Add new payment
            const payment: Payment = {
                id: payments.length > 0 ? Math.max(...payments.map(p => p.id)) + 1 : 1,
                studentName: newPayment.studentName || '',
                amount: newPayment.amount || 0,
                date: newPayment.date || new Date().toISOString().split('T')[0],
                status: (newPayment.status as 'Paid' | 'Pending' | 'Overdue') || 'Pending',
                method: (newPayment.method as 'Credit Card' | 'Bank Transfer' | 'Cash') || 'Credit Card',
            };
            setPayments([...payments, payment]);
            addActivity(`Recorded payment for: ${newPayment.studentName}`);
        }

        setIsModalOpen(false);
        setNewPayment({ studentName: '', amount: 0, date: '', status: 'Pending', method: 'Credit Card' });
        setEditingId(null);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Paid': return 'bg-green-100 text-green-800';
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'Overdue': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900">Payment Management</h2>
                    <p className="text-gray-500 mt-1">Track tuition fees and payment history.</p>
                </div>
                <button
                    onClick={handleAddNewClick}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Plus size={20} />
                    Record Payment
                </button>
            </div>

            {/* Search and Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex gap-4 items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search by student name..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="relative" ref={filterRef}>
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors ${filterStatus !== 'All' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'border-gray-300 hover:bg-gray-50 text-gray-700'}`}
                    >
                        <Filter size={20} />
                        {filterStatus === 'All' ? 'Filter' : filterStatus}
                    </button>

                    {isFilterOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 z-20 py-1">
                            {['All', 'Paid', 'Pending', 'Overdue'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => {
                                        setFilterStatus(status);
                                        setIsFilterOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center justify-between ${filterStatus === status ? 'text-indigo-600 font-medium' : 'text-gray-700'}`}
                                >
                                    {status}
                                    {filterStatus === status && <span className="w-2 h-2 rounded-full bg-indigo-600"></span>}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[400px]">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Student Name</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Amount</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Method</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredPayments.map((payment) => (
                            <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4">
                                    <span className="font-medium text-gray-900">{payment.studentName}</span>
                                </td>
                                <td className="px-6 py-4 text-gray-600 font-medium">
                                    ${payment.amount.toLocaleString()}
                                </td>
                                <td className="px-6 py-4 text-gray-600">{payment.date}</td>
                                <td className="px-6 py-4 text-gray-600">
                                    <div className="flex items-center gap-2">
                                        <CreditCard size={14} className="text-gray-400" />
                                        {payment.method}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                                        {payment.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right relative">
                                    <button
                                        onClick={() => setActiveActionId(activeActionId === payment.id ? null : payment.id)}
                                        className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
                                    >
                                        <MoreVertical size={18} />
                                    </button>

                                    {/* Action Menu */}
                                    {activeActionId === payment.id && (
                                        <div
                                            ref={actionMenuRef}
                                            className="absolute right-8 top-8 w-32 bg-white rounded-lg shadow-lg border border-gray-100 z-10 py-1"
                                        >
                                            <button
                                                onClick={() => handleEditClick(payment)}
                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                <Edit size={14} /> Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteClick(payment.id)}
                                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                            >
                                                <Trash2 size={14} /> Delete
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredPayments.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        No payments found matching your search.
                    </div>
                )}
            </div>

            {/* Registration/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all scale-100">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {editingId ? 'Edit Payment' : 'Record New Payment'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="studentName"
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        placeholder="Enter student name"
                                        value={newPayment.studentName}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="number"
                                            name="amount"
                                            required
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                            placeholder="0.00"
                                            value={newPayment.amount}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="date"
                                            name="date"
                                            required
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                            value={newPayment.date}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                    <select
                                        name="status"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        value={newPayment.status}
                                        onChange={handleInputChange}
                                    >
                                        <option value="Paid">Paid</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Overdue">Overdue</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Method</label>
                                    <select
                                        name="method"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        value={newPayment.method}
                                        onChange={handleInputChange}
                                    >
                                        <option value="Credit Card">Credit Card</option>
                                        <option value="Bank Transfer">Bank Transfer</option>
                                        <option value="Cash">Cash</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition-colors shadow-sm"
                                >
                                    {editingId ? 'Save Changes' : 'Record Payment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentManagement;
