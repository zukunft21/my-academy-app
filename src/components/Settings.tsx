import React, { useState } from 'react';
import { Save, Building, Mail, Phone, MapPin, Bell, Lock, LogOut } from 'lucide-react';

interface SettingsProps {
    addActivity: (message: string) => void;
}

const Settings = ({ addActivity }: SettingsProps) => {
    const [academyProfile, setAcademyProfile] = useState({
        name: 'My Academy',
        email: 'contact@myacademy.com',
        phone: '010-1234-5678',
        address: '123 Education St, Seoul, Korea',
    });

    const [notifications, setNotifications] = useState({
        email: true,
        sms: false,
    });

    const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setAcademyProfile(prev => ({ ...prev, [name]: value }));
    };

    const handleNotificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setNotifications(prev => ({ ...prev, [name]: checked }));
    };

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        addActivity('Updated academy profile settings');
        alert('Profile settings saved successfully!');
    };

    const handleSaveNotifications = () => {
        addActivity('Updated notification preferences');
        alert('Notification preferences saved successfully!');
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Settings</h2>
            <p className="text-gray-500 mb-8">Manage your academy profile and system preferences.</p>

            <div className="space-y-6">
                {/* Academy Profile Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <Building size={20} className="text-indigo-600" />
                            Academy Profile
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Update your academy's public information.</p>
                    </div>
                    <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Academy Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    value={academyProfile.name}
                                    onChange={handleProfileChange}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="email"
                                        name="email"
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        value={academyProfile.email}
                                        onChange={handleProfileChange}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        value={academyProfile.phone}
                                        onChange={handleProfileChange}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        name="address"
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        value={academyProfile.address}
                                        onChange={handleProfileChange}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 font-medium shadow-sm"
                            >
                                <Save size={18} />
                                Save Profile
                            </button>
                        </div>
                    </form>
                </div>

                {/* Notifications Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <Bell size={20} className="text-indigo-600" />
                            Notifications
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Manage how you receive alerts and updates.</p>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between py-2">
                            <div>
                                <h4 className="font-medium text-gray-900">Email Notifications</h4>
                                <p className="text-sm text-gray-500">Receive daily summaries and critical alerts via email.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="email"
                                    className="sr-only peer"
                                    checked={notifications.email}
                                    onChange={handleNotificationChange}
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>
                        <div className="flex items-center justify-between py-2 border-t border-gray-100">
                            <div>
                                <h4 className="font-medium text-gray-900">SMS Notifications</h4>
                                <p className="text-sm text-gray-500">Get instant alerts for urgent matters on your phone.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="sms"
                                    className="sr-only peer"
                                    checked={notifications.sms}
                                    onChange={handleNotificationChange}
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>
                        <div className="flex justify-end pt-4">
                            <button
                                onClick={handleSaveNotifications}
                                className="text-indigo-600 hover:text-indigo-800 font-medium px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors"
                            >
                                Save Preferences
                            </button>
                        </div>
                    </div>
                </div>

                {/* Account Actions */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <Lock size={20} className="text-indigo-600" />
                            Account Security
                        </h3>
                    </div>
                    <div className="p-6 flex gap-4">
                        <button className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 font-medium transition-colors flex items-center justify-center gap-2">
                            <Lock size={18} />
                            Change Password
                        </button>
                        <button
                            onClick={() => alert('Sign out functionality would go here.')}
                            className="flex-1 border border-red-200 text-red-600 bg-red-50 px-4 py-2 rounded-lg hover:bg-red-100 font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            <LogOut size={18} />
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
