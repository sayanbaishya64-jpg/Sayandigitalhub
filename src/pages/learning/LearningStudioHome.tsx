import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  GraduationCap, BookOpen, Video, FileText, Award, Search, ArrowRight, 
  CheckCircle2, Clock, Users, Sparkles, ShieldCheck, Play, Star, ExternalLink 
} from 'lucide-react';

interface LearningStudioHomeProps {
  setActivePage: (page: string) => void;
  onSelectCourse: (courseId: string) => void;
}

export const LearningStudioHome: React.FC<LearningStudioHomeProps> = ({ setActivePage, onSelectCourse }) => {
  const { learningCourses, learningEnrollments, currentUser, language } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(learningCourses.map(c => c.category)))];

  const filteredCourses = learningCourses.filter(course => {
    if (course.status !== 'published') return false;
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'All' || course.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-[#080D1F] via-[#0F172A] to-[#1E1B4B] text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden border border-[#263449]">
        <div className="absolute right-0 top-0 -mt-12 -mr-12 w-96 h-96 bg-[#00D4FF]/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2563EB]/20 border border-[#00D4FF]/30 text-[#00D4FF] text-xs font-bold uppercase tracking-wider shadow-sm">
            <Sparkles className="w-4 h-4" />
            <span>SDH Learning Studio</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            {language === 'bn' ? 'কোর্স তৈরি করুন। জ্ঞান সাজান। লার্নারদের ক্ষমতায়ন করুন।' : 'Create Courses. Organize Knowledge. Empower Learners.'}
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {language === 'bn' 
              ? 'পশ্চিমবঙ্গ ও কেন্দ্রীয় প্রতিযোগিতামূলক পরীক্ষার জন্য ভিডিও লেকচার, পিডিএফ নোটস, কুইজ এবং এআই সহায়তা সহ প্রফেশনাল লার্নিং প্ল্যাটফর্ম।' 
              : 'Explore structured courses with video lectures, interactive quizzes, downloadable PDFs, rich study notes, and AI-powered learning assistance.'}
          </p>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <button
              onClick={() => setActivePage('learning-studio-courses')}
              className="px-6 py-3.5 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:brightness-110 text-white font-bold rounded-xl shadow-lg shadow-[#2563EB]/30 transition flex items-center gap-2 cursor-pointer text-sm"
            >
              <span>Explore Courses</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {currentUser && (
              <button
                onClick={() => setActivePage('learning-studio-dashboard')}
                className="px-6 py-3.5 bg-slate-800/80 hover:bg-slate-700 text-white font-bold rounded-xl border border-slate-700 transition flex items-center gap-2 cursor-pointer text-sm"
              >
                <GraduationCap className="w-4 h-4 text-[#00D4FF]" />
                <span>My Learning Dashboard</span>
              </button>
            )}

            {currentUser?.role?.toLowerCase().includes('admin') && (
              <button
                onClick={() => setActivePage('learning-studio-admin')}
                className="px-6 py-3.5 bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 font-bold rounded-xl border border-indigo-700/50 transition flex items-center gap-2 cursor-pointer text-sm"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Course Creator Admin</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Search & Categories */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-[#263449] shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search courses, topics, exams..."
            className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-600 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-[#172033] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Course Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            Featured Courses & Masterclasses
          </h2>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
            {filteredCourses.length} Courses Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map(course => (
            <div 
              key={course.id}
              onClick={() => onSelectCourse(course.id)}
              className="bg-white dark:bg-[#111827] rounded-2xl overflow-hidden shadow-md border border-slate-200 dark:border-[#263449] hover:shadow-2xl transition group flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="w-full h-48 relative overflow-hidden bg-slate-100 dark:bg-slate-800">
                  {course.thumbnailUrl ? (
                    <img 
                      src={course.thumbnailUrl} 
                      alt={course.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-900 to-slate-900 text-white font-black text-2xl">
                      SDH
                    </div>
                  )}
                  <span className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {course.difficulty}
                  </span>
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    <span>{course.category}</span>
                    <span className="text-emerald-600 dark:text-emerald-400">{course.language}</span>
                  </div>

                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 transition line-clamp-2">
                    {language === 'bn' && course.bengaliTitle ? course.bengaliTitle : course.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {language === 'bn' && course.bengaliDescription ? course.bengaliDescription : course.description}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0 flex items-center justify-between border-t border-slate-100 dark:border-[#263449] mt-4">
                <span className="text-xs font-bold text-slate-500">
                  By {course.instructorName}
                </span>
                <span className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition shadow flex items-center gap-1.5">
                  <span>Start Learning</span>
                  <Play className="w-3 h-3 fill-white" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
