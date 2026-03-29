import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Plus, 
  Edit, 
  Trash2, 
  Clock, 
  Bell, 
  Save, 
  X, 
  Sun, 
  Moon,
  ChevronLeft,
  ChevronRight,
  Flag
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addMonths, subMonths, addDays, isToday, parseISO } from 'date-fns';

const App = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [notes, setNotes] = useState(() => {
    const savedNotes = localStorage.getItem('calendar-notes');
    if (savedNotes) {
      try {
        return JSON.parse(savedNotes);
      } catch (error) {
        console.error('Error parsing saved notes:', error);
        return [];
      }
    }
    return [];
  });
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [noteData, setNoteData] = useState({
    title: '',
    content: '',
    category: 'primary',
    reminder: false,
    reminderTime: ''
  });
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' or 'watch'
  const [currentTime, setCurrentTime] = useState(new Date());

  // Save notes to localStorage
  useEffect(() => {
    localStorage.setItem('calendar-notes', JSON.stringify(notes));
  }, [notes]);

  // Update current time for watch mode
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const daysInMonth = (date) => {
    const startDate = startOfWeek(startOfMonth(date));
    const endDate = endOfWeek(endOfMonth(date));
    const days = [];
    let day = startDate;

    while (day <= endDate) {
      days.push(day);
      day = addDays(day, 1);
    }

    return days;
  };

  const hasNotesForDate = (date) => {
    return notes.some(note => isSameDay(parseISO(note.date), date));
  };

  const getNotesForDate = (date) => {
    return notes.filter(note => isSameDay(parseISO(note.date), date));
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setViewMode('calendar');
  };

  const handleAddNote = () => {
    setEditingNote(null);
    setNoteData({
      title: '',
      content: '',
      category: 'primary',
      reminder: false,
      reminderTime: ''
    });
    setShowNoteModal(true);
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setNoteData({
      title: note.title,
      content: note.content,
      category: note.category,
      reminder: note.reminder || false,
      reminderTime: note.reminderTime || ''
    });
    setShowNoteModal(true);
  };

  const handleDeleteNote = (noteId) => {
    setNotes(notes.filter(note => note.id !== noteId));
  };

  const handleSaveNote = () => {
    if (!noteData.title.trim() || !noteData.content.trim()) return;

    const newNote = {
      id: editingNote ? editingNote.id : Date.now().toString(),
      date: format(selectedDate, 'yyyy-MM-dd'),
      title: noteData.title,
      content: noteData.content,
      category: noteData.category,
      reminder: noteData.reminder,
      reminderTime: noteData.reminderTime,
      createdAt: new Date().toISOString()
    };

    if (editingNote) {
      setNotes(notes.map(note => note.id === editingNote.id ? newNote : note));
    } else {
      setNotes([...notes, newNote]);
    }

    setShowNoteModal(false);
    setEditingNote(null);
  };

  const getNotesForSelectedDate = () => {
    return notes.filter(note => isSameDay(parseISO(note.date), selectedDate));
  };

  const nextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const prevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const formatDate = (date) => {
    return format(date, 'MMMM yyyy');
  };

  const formatTime = (date) => {
    return format(date, 'hh:mm:ss a');
  };

  const formatDay = (date) => {
    return format(date, 'EEEE, MMMM d, yyyy');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-8 h-8 text-blue-600" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Your Calendar
                </h1>
              </div>
              
              <div className="hidden md:flex items-center space-x-2 text-sm text-slate-600">
                <span className="px-3 py-1 bg-slate-100 rounded-full">
                  {formatDay(selectedDate)}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('calendar')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  viewMode === 'calendar' 
                    ? 'bg-blue-500 text-white shadow-lg' 
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Calendar
              </button>
              <button
                onClick={() => setViewMode('watch')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  viewMode === 'watch' 
                    ? 'bg-purple-500 text-white shadow-lg' 
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Watch
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {viewMode === 'calendar' ? (
          <div className="space-y-6">
            {/* Calendar Header */}
            <div 
              className="calendar-header"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-slate-800">{formatDate(currentDate)}</h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={prevMonth}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <ChevronLeft className="w-6 h-6 text-slate-600" />
                  </button>
                  <button
                    onClick={nextMonth}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <ChevronRight className="w-6 h-6 text-slate-600" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2 text-center text-sm font-bold mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                  <div key={day} className={`py-3 px-2 rounded-lg font-extrabold text-white shadow-md ${
                    index === 0 ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-red-300' : 
                    index === 6 ? 'bg-gradient-to-br from-blue-500 to-blue-600 shadow-blue-300' : 
                    'bg-gradient-to-br from-purple-500 to-purple-600 shadow-purple-300'
                  }`}>
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {daysInMonth(currentDate).map((day, index) => (
                  <div
                    key={index}
                    className={`date-cell ${
                      isSameMonth(day, currentDate) ? '' : 'text-white/60'
                    } ${
                      isToday(day) ? 'today' : ''
                    } ${
                      isSameDay(day, selectedDate) ? 'selected' : ''
                    } ${
                      hasNotesForDate(day) ? 'has-notes' : ''
                    }`}
                    onClick={() => handleDateClick(day)}
                  >
                    <div className="relative flex flex-col items-center justify-center">
                    <div className="text-lg font-bold text-white">{format(day, 'd')}</div>
                    {isToday(day) && (
                      <Flag className="absolute top-0 right-0 w-4 h-4 text-red-500 transform rotate-45 translate-x-1 -translate-y-1" />
                    )}
                  </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes Section */}
            <div 
              className="calendar-grid"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-slate-800">
                    Notes for {format(selectedDate, 'MMMM d, yyyy')}
                  </h3>
                  <p className="text-slate-600 text-sm">
                    {getNotesForSelectedDate().length} note(s)
                  </p>
                </div>
                <button
                  onClick={handleAddNote}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Note</span>
                </button>
              </div>

              <div className="grid gap-4">
                {getNotesForSelectedDate().length > 0 ? (
                  getNotesForSelectedDate().map((note) => (
                    <div
                      key={note.id}
                      className={`note-card ${note.category}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-semibold text-slate-800">{note.title}</h4>
                            <span className={`badge ${note.category}`}>
                              {note.category}
                            </span>
                            {note.reminder && (
                              <span className="badge warning flex items-center space-x-1">
                                <Bell className="w-4 h-4" />
                                <span>Reminder</span>
                              </span>
                            )}
                          </div>
                          <p className="text-slate-600 text-sm">{note.content}</p>
                          {note.reminderTime && (
                            <div className="flex items-center space-x-2 mt-2 text-xs text-slate-500">
                              <Clock className="w-4 h-4" />
                              <span>{note.reminderTime}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditNote(note)}
                            className="p-2 text-slate-600 hover:text-blue-600 transition-colors"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="p-2 text-slate-600 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <Calendar className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                    <p>No notes for this date. Click "Add Note" to create one!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Watch Mode */
          <div 
            className="watch-container"
          >
            <div className="mb-8">
              <div className="text-6xl font-mono font-bold text-slate-800 mb-2">
                {formatTime(currentTime)}
              </div>
              <div className="text-2xl text-slate-600">
                {formatDay(currentTime)}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6">
                <Sun className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-800 mb-2">Sunrise</h3>
                <p className="text-slate-600">6:30 AM</p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6">
                <Clock className="w-12 h-12 text-purple-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-800 mb-2">Current Time</h3>
                <p className="text-slate-600">Live Updates</p>
              </div>
              
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-6">
                <Moon className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-800 mb-2">Sunset</h3>
                <p className="text-slate-600">7:45 PM</p>
              </div>
            </div>

            <div className="mt-8 p-6 bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 rounded-2xl border-2 border-purple-300 shadow-lg">
              <h4 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">Today's Notes</h4>
              <div className="text-left space-y-3">
                {getNotesForDate(new Date()).length > 0 ? (
                  getNotesForDate(new Date()).map((note) => (
                    <div key={note.id} className="bg-gradient-to-r from-white to-blue-50 rounded-xl border-2 border-blue-200 mb-3 shadow-md hover:shadow-lg hover:scale-102 transition-all duration-200">
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h5 className="font-bold text-slate-800 text-lg">{note.title}</h5>
                          {note.reminder && <Bell className="w-5 h-5 text-orange-500 ml-2 flex-shrink-0" />}
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed">{note.content}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-slate-500 text-lg font-medium">No notes for today</p>
                    <div className="mt-4 flex justify-center">
                      <Calendar className="w-12 h-12 text-purple-300" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Note Modal */}
      {showNoteModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowNoteModal(false);
            }
          }}
        >
            <div
              className="bg-gradient-to-br from-white via-blue-50 to-purple-50 rounded-3xl shadow-2xl p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-slide-up border-2 border-purple-200"
            >
              <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-purple-300">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  {editingNote ? 'Edit Note' : 'Add New Note'}
                </h3>
                <button
                  onClick={() => setShowNoteModal(false)}
                  className="p-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full hover:from-red-600 hover:to-pink-600 transition-all duration-200 hover:scale-110 shadow-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={noteData.title}
                    onChange={(e) => setNoteData({...noteData, title: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border-2 border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gradient-to-r from-blue-50 to-purple-50 text-slate-800 placeholder-slate-500"
                    placeholder="Enter note title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                    Content
                  </label>
                  <textarea
                    value={noteData.content}
                    onChange={(e) => setNoteData({...noteData, content: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border-2 border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-gradient-to-r from-purple-50 to-pink-50 text-slate-800 placeholder-slate-500 resize-none"
                    rows="4"
                    placeholder="Enter note content"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-3">
                    Category
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {['primary', 'success', 'warning', 'danger'].map((category) => (
                      <button
                        key={category}
                        onClick={() => setNoteData({...noteData, category})}
                        className={`px-4 py-3 rounded-xl text-sm font-bold capitalize transition-all transform hover:scale-105 ${
                          noteData.category === category 
                            ? 'ring-2 ring-white shadow-lg bg-gradient-to-r ' +
                              (category === 'primary' ? 'from-blue-500 to-blue-600 text-white' :
                               category === 'success' ? 'from-green-500 to-green-600 text-white' :
                               category === 'warning' ? 'from-yellow-500 to-orange-500 text-white' :
                               'from-red-500 to-red-600 text-white')
                            : 'bg-gradient-to-r from-slate-100 to-slate-200 text-slate-700 hover:from-slate-200 hover:to-slate-300'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-xl border-2 border-blue-300">
                  <input
                    type="checkbox"
                    id="reminder"
                    checked={noteData.reminder}
                    onChange={(e) => setNoteData({...noteData, reminder: e.target.checked})}
                    className="w-6 h-6 text-blue-600 bg-white border-2 border-blue-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <label htmlFor="reminder" className="text-sm font-bold text-blue-800 cursor-pointer">
                    Set Reminder
                  </label>
                </div>

                {noteData.reminder && (
                  <div className="animate-slide-up">
                    <label className="block text-sm font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
                      Reminder Time
                    </label>
                    <input
                      type="time"
                      value={noteData.reminderTime}
                      onChange={(e) => setNoteData({...noteData, reminderTime: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border-2 border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-gradient-to-r from-orange-50 to-red-50 text-slate-800"
                    />
                  </div>
                )}

                <div className="flex space-x-4 pt-6 border-t-2 border-purple-300">
                  <button
                    onClick={handleSaveNote}
                    className="btn btn-primary flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                  >
                    <Save className="w-5 h-5" />
                    <span>Save Note</span>
                  </button>
                  <button
                    onClick={() => setShowNoteModal(false)}
                    className="btn btn-secondary flex-1 bg-gradient-to-r from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;