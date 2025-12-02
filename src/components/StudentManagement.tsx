import React, { useState, useEffect, useRef } from 'react';
import { Search, Filter, Plus, X, MoreVertical, User, Phone, School, Edit, Trash2 } from 'lucide-react';

export interface Student {
    id: number;
    name: string;
    school: string;
    grade: string;
    parentContact: string;
    joinedDate: string;
    status: string;
}

interface StudentManagementProps {
    students: Student[];
    setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
    addActivity: (message: string) => void;
    selectedSearchTerm?: string;
}

const StudentManagement = ({ students, setStudents, addActivity, selectedSearchTerm }: StudentManagementProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [newStudent, setNewStudent] = useState({ name: '', school: '', grade: '', parentContact: '' });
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

    // Update search term when selectedSearchTerm prop changes
    useEffect(() => {
        if (selectedSearchTerm) {
            setSearchTerm(selectedSearchTerm);
        }
    }, [selectedSearchTerm]);

    // Filter students based on search term
    // Filter students based on search term and status
    const filteredStudents = students.filter(student =>
        (filterStatus === 'All' || student.status === filterStatus) &&
        (student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.school.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewStudent(prev => ({ ...prev, [name]: value }));
    };

    const handleEditClick = (student: Student) => {
        setNewStudent({
            name: student.name,
            school: student.school,
            grade: student.grade,
            parentContact: student.parentContact
        });
        setEditingId(student.id);
        setIsModalOpen(true);
        setActiveActionId(null);
    };

    const handleDeleteClick = (id: number) => {
        if (window.confirm('Are you sure you want to delete this student?')) {
            const studentToDelete = students.find(s => s.id === id);
            setStudents(students.filter(s => s.id !== id));
            addActivity(`Deleted student: ${studentToDelete?.name}`);
        }
        setActiveActionId(null);
    };

    const handleAddNewClick = () => {
        setNewStudent({ name: '', school: '', grade: '', parentContact: '' });
        setEditingId(null);
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (editingId) {
            // Update existing student
            setStudents(students.map(student =>
                student.id === editingId
                    ? { ...student, ...newStudent }
                    : student
            ));
            addActivity(`Updated student info: ${newStudent.name}`);
        } else {
            // Add new student
            const student: Student = {
                id: students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1,
                ...newStudent,
                joinedDate: new Date().toISOString().split('T')[0],
                status: 'Active',
            };
            setStudents([...students, student]);
            addActivity(`Registered new student: ${newStudent.name}`);
        }

        setIsModalOpen(false);
        setNewStudent({ name: '', school: '', grade: '', parentContact: '' });
        setEditingId(null);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Active': return 'bg-green-100 text-green-800';
            case 'Paused': return 'bg-yellow-100 text-yellow-800';
            case 'Inactive': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900">Student Management</h2>
                    <p className="text-gray-500 mt-1">Manage your students and their information.</p>
                </div>
                <button
                    onClick={handleAddNewClick}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Plus size={20} />
                    Add New Student
                </button>
            </div>

            {/* Search and Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex gap-4 items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search by name or school..."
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
                            {['All', 'Active', 'Paused', 'Inactive'].map((status) => (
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
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Name</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">School / Grade</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Parent Contact</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Joined Date</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredStudents.map((student) => (
                            <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-sm">
                                            {student.name.charAt(0)}
                                        </div>
                                        <span className="font-medium text-gray-900">{student.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-gray-600">
                                    <div className="flex flex-col">
                                        <span className="font-medium">{student.school}</span>
                                        <span className="text-xs text-gray-400">{student.grade}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-gray-600">{student.parentContact}</td>
                                <td className="px-6 py-4 text-gray-600">{student.joinedDate}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
                                        {student.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right relative">
                                    <button
                                        onClick={() => setActiveActionId(activeActionId === student.id ? null : student.id)}
                                        className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
                                    >
                                        <MoreVertical size={18} />
                                    </button>

                                    {/* Action Menu */}
                                    {activeActionId === student.id && (
                                        <div
                                            ref={actionMenuRef}
                                            className="absolute right-8 top-8 w-32 bg-white rounded-lg shadow-lg border border-gray-100 z-10 py-1"
                                        >
                                            <button
                                                onClick={() => handleEditClick(student)}
                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                <Edit size={14} /> Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteClick(student.id)}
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
                {filteredStudents.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        No students found matching your search.
                    </div>
                )}
            </div>

            {/* Registration/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all scale-100">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {editingId ? 'Edit Student' : 'Register New Student'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        placeholder="Enter student name"
                                        value={newStudent.name}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">School</label>
                                    <div className="relative">
                                        <School className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            name="school"
                                            required
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                            placeholder="School name"
                                            value={newStudent.school}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
                                    <input
                                        type="text"
                                        name="grade"
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        placeholder="e.g. 10th"
                                        value={newStudent.grade}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Parent Contact</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="tel"
                                        name="parentContact"
                                        required
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        placeholder="010-0000-0000"
                                        value={newStudent.parentContact}
                                        onChange={handleInputChange}
                                    />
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
                                    {editingId ? 'Save Changes' : 'Register Student'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentManagement;
