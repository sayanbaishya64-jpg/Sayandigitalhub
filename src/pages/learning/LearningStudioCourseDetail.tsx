import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  GraduationCap, BookOpen, Video, FileText, Award, Clock, Users, 
  CheckCircle2, ArrowLeft, Play, ShieldCheck, Sparkles, AlertCircle 
} from 'lucide-react';

interface LearningStudioCourseDetailProps {
  courseId: string;
  setActivePage: (page: string) => void;
  onStartLearn: (courseId: string) => void;
}

export const LearningStudioCourseDetail: React.FC<LearningStudioCourseDetailProps> = ({ courseId, setActivePage, onStartLearn }) => {
  const { 
    learningCourses, learningModules, learningLessons, learningTests, 
    learningEnrollments, enrollCourse, currentUser, language 
  } = useApp();

  const [enrollError, setEnrollError] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  const course = learningCourses.find(c => c.id === courseId);
  const modules = learningModules.filter(m => m.courseId === courseId).sort((a, b) => a.orderIndex - b.orderIndex);
  const lessons = learningLessons.filter(l => l.courseId === courseId);
  const tests = learningTests.filter(t => t.courseId === courseId);

  const isEnrolled = currentUser ? learningEnrollments.some(e => e.courseId === courseId && e.userId === currentUser.id) : false;

  if (!course) {
    return (
      <div className="max-w-md mx-auto my-20 bg-white dark:bg-[#111827] p-8 rounded-3xl shadow-xl text-center space-y-4 border border-slate-200 dark:border-[#263449]">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Course Not Found</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">The requested course does not exist or has been removed.</p>
        <button onClick={() => setActivePage('learning-studio-courses')} className="px-6 py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl">
          Back to Catalog
        </button>
      </div>
    );
  }

  const handleEnroll = async () => {
    if (!currentUser) {
      setActivePage('learning-studio-dashboard');
      return;
    }
    setEnrolling(true);
    setEnrollError('');
    try {
      await enrollCourse(course.id);
      onStartLearn(course.id);
    } catch (err: any) {
      setEnrollError(err.message || 'Failed to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Top Navigation */}
      <button
        onClick={() => setActivePage('learning-studio-courses')}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Course Catalog</span>
      </button>

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-[#080D1F] via-[#0F172A] to-[#1E1B4B] text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden border border-[#263449] grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
        <div className="lg:col-span-2 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2563EB]/20 border border-[#00D4FF]/30 text-[#00D4FF] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>{course.category}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            {language === 'bn' && course.bengaliTitle ? course.bengaliTitle : course.title}
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            {language === 'bn' && course.bengaliDescription ? course.bengaliDescription : course.description}
          </p>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-semibold text-slate-300">
            <div className="flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#00D4FF]" />
              <span>Instructor: <strong>{course.instructorName}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Level: <strong>{course.difficulty}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>Language: <strong>{course.language}</strong></span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl shadow-xl border border-slate-200 dark:border-[#263449] text-slate-900 dark:text-slate-100 space-y-6">
          <div className="w-full h-40 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
            {course.thumbnailUrl ? (
              <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-slate-400">SDH Course</div>
            )}
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">Total Modules</span>
              <span className="font-bold">{modules.length} Modules</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">Total Lessons</span>
              <span className="font-bold">{lessons.length} Lessons</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Chapter Tests</span>
              <span className="font-bold">{tests.length} Quizzes</span>
            </div>
          </div>

          {enrollError && (
            <p className="text-xs text-rose-500 font-bold bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl">{enrollError}</p>
          )}

          {isEnrolled ? (
            <button
              onClick={() => onStartLearn(course.id)}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer text-xs"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Continue Learning</span>
            </button>
          ) : (
            <button
              onClick={handleEnroll}
              disabled={enrolling}
              className="w-full py-3.5 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:brightness-110 text-white font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer text-xs disabled:opacity-50"
            >
              <GraduationCap className="w-4 h-4" />
              <span>{enrolling ? 'Enrolling...' : 'Enroll For Free Now'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Curriculum Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Course Curriculum & Syllabus</h2>

        {modules.length === 0 ? (
          <div className="bg-white dark:bg-[#111827] p-8 rounded-2xl border border-slate-200 dark:border-[#263449] text-center">
            <p className="text-xs text-slate-500">Modules and lessons are currently being updated by the instructor.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {modules.map((module, mIdx) => {
              const modLessons = lessons.filter(l => l.moduleId === module.id).sort((a, b) => a.orderIndex - b.orderIndex);
              const modTest = tests.find(t => t.moduleId === module.id);
              return (
                <div key={module.id} className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#263449] overflow-hidden shadow-sm">
                  <div className="bg-slate-50 dark:bg-[#172033] p-4 sm:p-5 border-b border-slate-200 dark:border-[#263449] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">Module {mIdx + 1}</span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{module.title}</h3>
                    </div>
                    <span className="text-xs font-semibold text-slate-500">{modLessons.length} Lessons</span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {modLessons.length === 0 ? (
                      <div className="p-4 text-xs text-slate-500 italic">No lessons added to this module yet.</div>
                    ) : (
                      modLessons.map((lesson, lIdx) => (
                        <div key={lesson.id} className="p-4 sm:px-6 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
                              {lesson.type === 'video' && <Video className="w-4 h-4" />}
                              {lesson.type === 'pdf' && <FileText className="w-4 h-4" />}
                              {lesson.type === 'notes' && <BookOpen className="w-4 h-4" />}
                              {lesson.type === 'resource' && <Sparkles className="w-4 h-4" />}
                              {lesson.type === 'test' && <Award className="w-4 h-4" />}
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{lesson.title}</h4>
                              <span className="text-[10px] text-slate-500 uppercase font-semibold">{lesson.type}</span>
                            </div>
                          </div>
                          <span className="text-xs text-slate-400 font-medium">Lesson {lIdx + 1}</span>
                        </div>
                      ))
                    )}
                    {modTest && (
                      <div className="p-4 sm:px-6 flex items-center justify-between bg-amber-50/40 dark:bg-amber-950/20">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold text-xs shrink-0">
                            <Award className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{modTest.title}</h4>
                            <span className="text-[10px] text-amber-600 font-semibold uppercase">Chapter Assessment Quiz ({modTest.questions?.length || 0} Questions)</span>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-amber-600">{modTest.totalMarks} Marks</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
