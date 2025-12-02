import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../context/AuthContext';
import { User, Lock, Mail, ArrowRight, Plus, X } from 'lucide-react';

interface SignupPageProps {
    onSwitchToLogin: () => void;
}

const SignupPage = ({ onSwitchToLogin }: SignupPageProps) => {
    const { login } = useAuth();
    const [role, setRole] = useState<UserRole>('parent');
    const [name, setName] = useState('');
    const [studentNames, setStudentNames] = useState<string[]>(['']);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleAddStudent = () => {
        setStudentNames([...studentNames, '']);
    };

    const handleRemoveStudent = (index: number) => {
        const newStudentNames = studentNames.filter((_, i) => i !== index);
        setStudentNames(newStudentNames.length ? newStudentNames : ['']);
    };

    const handleStudentNameChange = (index: number, value: string) => {
        const newStudentNames = [...studentNames];
        newStudentNames[index] = value;
        setStudentNames(newStudentNames);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (role === 'parent' && studentNames.some(name => !name.trim())) {
            alert('Please enter names for all students');
            return;
        }
        // Filter out empty names just in case
        const validStudentNames = studentNames.filter(name => name.trim());
        login(email, role, validStudentNames);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="p-8 bg-indigo-600 text-center">
                    <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
                    <p className="text-indigo-100">Join our academy community</p>
                </div>

                <div className="p-8">
                    {/* Role Selection */}
                    <div className="flex bg-gray-100 p-1 rounded-lg mb-8">
                        {(['admin', 'instructor', 'parent'] as UserRole[]).map((r) => (
                            <button
                                key={r}
                                onClick={() => setRole(r)}
                                className={`flex-1 py-2 text-sm font-medium rounded-md capitalize transition-all ${role === r
                                    ? 'bg-white text-indigo-600 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                {r}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                                <input
                                    type="text"
                                    required
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                        </div>

                        {role === 'parent' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Student Names</label>
                                <div className="space-y-3">
                                    {studentNames.map((studentName, index) => (
                                        <div key={index} className="relative flex gap-2">
                                            <div className="relative flex-1">
                                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                                                <input
                                                    type="text"
                                                    required
                                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                                    placeholder={`Student ${index + 1} Name`}
                                                    value={studentName}
                                                    onChange={(e) => handleStudentNameChange(index, e.target.value)}
                                                />
                                            </div>
                                            {studentNames.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveStudent(index)}
                                                    className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center"
                                                    title="Remove Student"
                                                >
                                                    <X size={20} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={handleAddStudent}
                                        className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                                    >
                                        <Plus size={16} /> Add Another Student
                                    </button>
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                                <input
                                    type="email"
                                    required
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                                <input
                                    type="password"
                                    required
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    placeholder="Create a password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg transform active:scale-95 duration-200 mt-4"
                        >
                            Create Account <ArrowRight size={20} />
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Already have an account?{' '}
                            <button
                                onClick={onSwitchToLogin}
                                className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors"
                            >
                                Sign In
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignupPage;
