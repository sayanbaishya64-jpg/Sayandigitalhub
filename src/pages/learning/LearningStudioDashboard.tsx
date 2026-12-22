import React from 'react';
import { useApp } from '../../context/AppContext';
import { GraduationCap, BookOpen, CheckCircle2, Clock, Award, Play, ArrowRight, ShieldAlert } from 'lucide-react';

interface LearningStudioDashboardProps {
  setActivePage: (page: string) => void;
  onSelectCourse: (courseId: string) => void;
  onStartLearn: (courseId: string) => void;
}

export const LearningStudioDashboard: React.FC<LearningStudioDashboardProps> = ({ setActivePage, onSelectCourse, onStartLearn }) => {
  const { currentUser, learningCourses, learningEnrollments, learningTestAttempts, learningTests } = useApp();

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto my-20 bg-white dark:bg-[#111827] p-8 rounded-3xl shadow-xl text-center space-y-4 border border-slate-200 dark:border-[#263449]">
        <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Sign In Required</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">Please sign in to access your student learning dashboard and track your course progress.</p>
        <button onClick={() => setActivePage('learning-studio')} className="px-6 py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl">
          Browse Courses
        </button>
      </div>
    );
  }

  const myEnrollments = learningEnrollments.filter(e => e.userId === currentUser.id);
  const myAttempts = learningTestAttempts.filter(a => a.userId === currentUser.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#080D1F] via-[#0F172A] to-[#1E1B4B] text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 border border-[#263449]">
        <div>
          <span className="bg-[#2563EB]/20 text-[#00D4FF] text-xs font-bold px-3.5 py-1 rounded-full uppercase tracking-wider border border-[#00D4FF]/30">
            Student Learning Hub
          </span>
          <h1 className="text-3xl font-black mt-2">Welcome Back, {currentUser.name}!</h1>
          <p className="text-slate-300 text-sm mt-1">Continue your learning journey, review test scores, and track completed lessons.</p>
        </div>
        <button
          onClick={() => setActivePage('learning-studio-courses')}
          className="bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white font-bold px-6 py-3.5 rounded-xl shadow transition text-xs flex items-center gap-2 cursor-pointer"
        >
          <span>Explore More Courses</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-[#263449] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center font-bold">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{myEnrollments.length}</span>
            <span className="block text-xs font-semibold text-slate-500 uppercase">Enrolled Courses</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-[#263449] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
              {myEnrollments.reduce((acc, e) => acc + (e.completedLessons?.length || 0), 0)}
            </span>
            <span className="block text-xs font-semibold text-slate-500 uppercase">Completed Lessons</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-[#263449] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center font-bold">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{myAttempts.length}</span>
            <span className="block text-xs font-semibold text-slate-500 uppercase">Tests Attempted</span>
          </div>
        </div>
      </div>

      {/* Enrolled Courses Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">My Enrolled Courses</h2>
        {myEnrollments.length === 0 ? (
          <div className="bg-white dark:bg-[#111827] p-10 rounded-2xl text-center border border-slate-200 dark:border-[#263449] space-y-4">
            <GraduationCap className="w-12 h-12 text-slate-400 mx-auto" />
            <p className="text-sm text-slate-600 dark:text-slate-300">You haven't enrolled in any courses yet.</p>
            <button
              onClick={() => setActivePage('learning-studio-courses')}
              className="px-5 py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl"
            >
              Browse Course Catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {myEnrollments.map(enr => {
              const course = learningCourses.find(c => c.id === enr.courseId);
              if (!course) return null;
              return (
                <div key={enr.id} className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-[#263449] shadow-md space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 px-2.5 py-1 rounded-full uppercase">
                        {course.category}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-2">{course.title}</h3>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                      <span>Progress</span>
                      <span>{enr.progressPercent || 0}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600 transition-all duration-500" style={{ width: `${enr.progressPercent || 0}%` }}></div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      onClick={() => onSelectCourse(course.id)}
                      className="flex-1 py-2.5 bg-slate-100 dark:bg-[#1f293d] hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
                    >
                      Course Details
                    </button>
                    <button
                      onClick={() => onStartLearn(course.id)}
                      className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Continue Learning</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Test Scores History */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Test & Quiz Score History</h2>
        {myAttempts.length === 0 ? (
          <div className="bg-white dark:bg-[#111827] p-8 rounded-2xl text-center border border-slate-200 dark:border-[#263449]">
            <p className="text-xs text-slate-500">No test attempts recorded yet. Complete chapter tests inside your courses to see scores here.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#263449] overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#172033] border-b border-slate-200 dark:border-[#263449] font-bold text-slate-500 uppercase">
                  <th className="p-4">Test Title</th>
                  <th className="p-4">Score</th>
                  <th className="p-4">Result</th>
                  <th className="p-4">Submitted Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {myAttempts.map(att => {
                  const test = learningTests.find(t => t.id === att.testId);
                  return (
                    <tr key={att.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="p-4 font-bold text-slate-900 dark:text-slate-100">{test?.title || 'Chapter Assessment'}</td>
                      <td className="p-4 font-mono font-bold">{att.score} / {att.totalMarks}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full font-bold uppercase ${att.passed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'}`}>
                          {att.passed ? 'Passed' : 'Needs Practice'}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500">{new Date(att.submittedAt).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
