import React, { useState, useEffect } from 'react';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, addMinutes, setHours, setMinutes, getHours, getMinutes } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { X, Trash2, Save, Clock, Search } from 'lucide-react';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = {
    'en-US': enUS,
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

export interface CalendarEvent {
    id: number;
    title: string;
    instructor: string;
    room: string;
    start: Date;
    end: Date;
    resourceId?: string;
    color?: string;
    students?: string[]; // List of student names enrolled in this class
}

const COLORS = [
    { label: 'Blue', value: '#3B82F6' },
    { label: 'Green', value: '#10B981' },
    { label: 'Yellow', value: '#F59E0B' },
    { label: 'Red', value: '#EF4444' },
    { label: 'Purple', value: '#8B5CF6' },
    { label: 'Pink', value: '#EC4899' },
    { label: 'Gray', value: '#6B7280' },
];

const TIME_SLOTS = Array.from({ length: 29 }, (_, i) => {
    const hour = Math.floor(i / 2) + 8; // Start from 8:00
    const minute = (i % 2) * 30;
    return {
        label: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
        hour,
        minute
    };
});

interface ClassScheduleProps {
    events: CalendarEvent[];
    onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
    onUpdateEvent: (event: CalendarEvent) => void;
    onDeleteEvent: (id: number, title: string) => void;
    selectedSearchTerm?: string;
    user?: { role: string; studentNames?: string[] } | null;
}

const ClassSchedule = ({ events, onAddEvent, onUpdateEvent, onDeleteEvent, selectedSearchTerm, user }: ClassScheduleProps) => {
    const [view, setView] = useState(Views.WEEK);
    const [date, setDate] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentEvent, setCurrentEvent] = useState<Partial<CalendarEvent>>({});
    const [searchTerm, setSearchTerm] = useState('');

    // Update search term when selectedSearchTerm prop changes
    useEffect(() => {
        if (selectedSearchTerm) {
            setSearchTerm(selectedSearchTerm);
        }
    }, [selectedSearchTerm]);

    const filteredEvents = events.filter(event => {
        // Search filter
        const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            event.instructor.toLowerCase().includes(searchTerm.toLowerCase());

        // Parent filter: Show only if any of the parent's students are enrolled
        if (user?.role === 'parent' && user.studentNames?.length) {
            return matchesSearch && user.studentNames.some(studentName =>
                event.students?.includes(studentName)
            );
        }

        return matchesSearch;
    });
    const handleSelectSlot = (slotInfo: any) => {
        setCurrentEvent({
            start: slotInfo.start,
            end: addMinutes(slotInfo.start, 60), // Default 1 hour duration
            title: '',
            instructor: '',
            room: '',
            color: COLORS[0].value,
        });
        setIsModalOpen(true);
    };

    const handleSelectEvent = (event: CalendarEvent) => {
        setCurrentEvent({ ...event });
        setIsModalOpen(true);
    };

    const handleDelete = () => {
        if (currentEvent.id && window.confirm('Are you sure you want to delete this class?')) {
            onDeleteEvent(currentEvent.id, currentEvent.title || 'Class');
            setIsModalOpen(false);
        }
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentEvent.start || !currentEvent.end) return;

        if (currentEvent.id) {
            // Update
            onUpdateEvent(currentEvent as CalendarEvent);
        } else {
            // Create
            onAddEvent(currentEvent as Omit<CalendarEvent, 'id'>);
        }
        setIsModalOpen(false);
    };

    const eventPropGetter = (event: CalendarEvent) => {
        return {
            style: {
                backgroundColor: event.color || '#3B82F6',
                borderRadius: '4px',
                opacity: 0.8,
                color: 'white',
                border: '0px',
                display: 'block'
            }
        };
    };

    // Helper to update time of current event
    const updateTime = (type: 'start' | 'end', hour: number, minute: number) => {
        if (!currentEvent[type]) return;
        const newDate = setMinutes(setHours(currentEvent[type]!, hour), minute);
        setCurrentEvent(prev => ({ ...prev, [type]: newDate }));
    };

    return (
        <div className="p-8 h-[calc(100vh-100px)] flex flex-col space-y-4">
            <div>
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900">Class Schedule</h2>
                        <p className="text-gray-500 mt-1">Manage weekly class schedules. Click on the calendar to add or edit classes.</p>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search classes..."
                            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <Calendar
                    localizer={localizer}
                    events={filteredEvents}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: '100%' }}
                    view={view}
                    onView={(newView: any) => setView(newView)}
                    date={date}
                    onNavigate={setDate}
                    min={new Date(2025, 10, 24, 8, 0)}
                    max={new Date(2025, 10, 24, 22, 0)}
                    selectable
                    onSelectSlot={handleSelectSlot}
                    onSelectEvent={handleSelectEvent}
                    eventPropGetter={eventPropGetter}
                />
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all scale-100">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {currentEvent.id ? 'Edit Class' : 'Add New Class'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Class Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    value={currentEvent.title || ''}
                                    onChange={e => setCurrentEvent({ ...currentEvent, title: e.target.value })}
                                    placeholder="e.g. Math - Algebra"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Instructor</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        value={currentEvent.instructor || ''}
                                        onChange={e => setCurrentEvent({ ...currentEvent, instructor: e.target.value })}
                                        placeholder="Name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Room</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        value={currentEvent.room || ''}
                                        onChange={e => setCurrentEvent({ ...currentEvent, room: e.target.value })}
                                        placeholder="Room No."
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                                        <Clock size={14} /> Start Time
                                    </label>
                                    <select
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        value={currentEvent.start ? `${getHours(currentEvent.start).toString().padStart(2, '0')}:${getMinutes(currentEvent.start).toString().padStart(2, '0')}` : ''}
                                        onChange={e => {
                                            const [h, m] = e.target.value.split(':').map(Number);
                                            updateTime('start', h, m);
                                        }}
                                    >
                                        {TIME_SLOTS.map(slot => (
                                            <option key={`start-${slot.label}`} value={slot.label}>{slot.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                                        <Clock size={14} /> End Time
                                    </label>
                                    <select
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        value={currentEvent.end ? `${getHours(currentEvent.end).toString().padStart(2, '0')}:${getMinutes(currentEvent.end).toString().padStart(2, '0')}` : ''}
                                        onChange={e => {
                                            const [h, m] = e.target.value.split(':').map(Number);
                                            updateTime('end', h, m);
                                        }}
                                    >
                                        {TIME_SLOTS.map(slot => (
                                            <option key={`end-${slot.label}`} value={slot.label}>{slot.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Class Color</label>
                                <div className="flex gap-2 flex-wrap">
                                    {COLORS.map(color => (
                                        <button
                                            key={color.value}
                                            type="button"
                                            onClick={() => setCurrentEvent({ ...currentEvent, color: color.value })}
                                            className={`w-8 h-8 rounded-full border-2 transition-all ${currentEvent.color === color.value ? 'border-gray-600 scale-110' : 'border-transparent hover:scale-105'}`}
                                            style={{ backgroundColor: color.value }}
                                            title={color.label}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                {currentEvent.id && (
                                    <button
                                        type="button"
                                        onClick={handleDelete}
                                        className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 font-medium transition-colors flex items-center gap-2"
                                    >
                                        <Trash2 size={18} /> Delete
                                    </button>
                                )}
                                <div className="flex-1"></div>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition-colors shadow-sm flex items-center gap-2"
                                >
                                    <Save size={18} /> Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClassSchedule;
