import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, GraduationCap, Play, Filter, ArrowRight } from 'lucide-react';

interface LearningStudioCoursesProps {
  onSelectCourse: (courseId: string) => void;
  setActivePage: (page: string) => void;
}

export const LearningStudioCourses: React.FC<LearningStudioCoursesProps> = ({ onSelectCourse, setActivePage }) => {
  const { learningCourses, language } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  const categories = ['All', ...Array.from(new Set(learningCourses.map(c => c.category)))];

  const filtered = learningCourses.filter(c => {
    if (c.status !== 'published') return false;
    const matchSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = selectedCategory === 'All' || c.category === selectedCategory;
    const matchDiff = selectedDifficulty === 'All' || c.difficulty === selectedDifficulty;
    return matchSearch && matchCat && matchDiff;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <span className="bg-indigo-500/20 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            SDH Learning Studio Catalog
          </span>
          <h1 className="text-3xl font-black mt-2">All Professional Courses</h1>
          <p className="text-slate-300 text-sm mt-1">Browse all available courses, masterclasses, and exam prep modules.</p>
        </div>
        <button
          onClick={() => setActivePage('learning-studio-dashboard')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl shadow transition text-xs"
        >
          My Student Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-[#263449]">
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search course title..."
            className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 outline-none"
          />
        </div>

        <div>
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none"
          >
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div>
          <select
            value={selectedDifficulty}
            onChange={e => setSelectedDifficulty(e.target.value)}
            className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="All">All Difficulty Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(course => (
          <div
            key={course.id}
            onClick={() => onSelectCourse(course.id)}
            className="bg-white dark:bg-[#111827] rounded-2xl overflow-hidden shadow-md border border-slate-200 dark:border-[#263449] hover:shadow-xl transition flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-full h-44 bg-slate-100 dark:bg-slate-800 relative">
                {course.thumbnailUrl ? (
                  <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-slate-500">Course Banner</div>
                )}
                <span className="absolute top-3 right-3 bg-black/60 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">
                  {course.difficulty}
                </span>
              </div>
              <div className="p-6 space-y-2">
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">{course.category}</span>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 line-clamp-2">{course.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{course.description}</p>
              </div>
            </div>
            <div className="p-6 pt-0 flex items-center justify-between border-t border-slate-100 dark:border-[#263449] mt-4">
              <span className="text-xs text-slate-500 font-medium">Instructor: {course.instructorName}</span>
              <span className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1">
                <span>View</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
