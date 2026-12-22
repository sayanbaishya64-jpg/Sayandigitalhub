import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  GraduationCap, BookOpen, Video, FileText, Award, CheckCircle2, 
  ArrowLeft, Play, ExternalLink, ChevronRight, Check, X, ShieldAlert 
} from 'lucide-react';

interface LearningStudioLearnProps {
  courseId: string;
  setActivePage: (page: string) => void;
}

export const LearningStudioLearn: React.FC<LearningStudioLearnProps> = ({ courseId, setActivePage }) => {
  const { 
    currentUser, learningCourses, learningModules, learningLessons, 
    learningTests, learningEnrollments, updateLessonProgress, submitTestAttempt 
  } = useApp();

  const course = learningCourses.find(c => c.id === courseId);
  const modules = learningModules.filter(m => m.courseId === courseId).sort((a, b) => a.orderIndex - b.orderIndex);
  const lessons = learningLessons.filter(l => l.courseId === courseId);
  const tests = learningTests.filter(t => t.courseId === courseId);

  const enrollment = currentUser ? learningEnrollments.find(e => e.courseId === courseId && e.userId === currentUser.id) : null;

  const [activeLessonId, setActiveLessonId] = useState<string>(lessons[0]?.id || '');
  const [activeTest, setActiveTest] = useState<any | null>(null);
  const [testAnswers, setTestAnswers] = useState<Record<string, number>>({});
  const [testResult, setTestResult] = useState<any | null>(null);
  const [submittingTest, setSubmittingTest] = useState(false);

  if (!course) {
    return (
      <div className="max-w-md mx-auto my-20 bg-white dark:bg-[#111827] p-8 rounded-3xl shadow-xl text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Course Not Found</h2>
        <button onClick={() => setActivePage('learning-studio-courses')} className="px-6 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl">
          Back to Catalog
        </button>
      </div>
    );
  }

  if (!currentUser || !enrollment) {
    return (
      <div className="max-w-md mx-auto my-20 bg-white dark:bg-[#111827] p-8 rounded-3xl shadow-xl text-center space-y-4 border border-slate-200 dark:border-[#263449]">
        <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Enrollment Required</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">You must enroll in this course before accessing the immersive learning studio.</p>
        <button onClick={() => setActivePage(`learning-studio-course-${courseId}`)} className="px-6 py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl">
          View Course Details & Enroll
        </button>
      </div>
    );
  }

  const activeLesson = lessons.find(l => l.id === activeLessonId) || lessons[0];
  const completedLessons = enrollment.completedLessons || [];

  const handleToggleComplete = async (lessonId: string) => {
    const isCompleted = completedLessons.includes(lessonId);
    const updated = isCompleted 
      ? completedLessons.filter(id => id !== lessonId)
      : [...completedLessons, lessonId];
    
    await updateLessonProgress(courseId, updated);
  };

  const handleTestSubmit = async () => {
    if (!activeTest) return;
    setSubmittingTest(true);
    try {
      let score = 0;
      let total = activeTest.totalMarks || (activeTest.questions?.length * 10);
      let marksPerQ = total / (activeTest.questions?.length || 1);

      activeTest.questions.forEach((q: any) => {
        if (testAnswers[q.id] === q.correctAnswerIndex) {
          score += (q.marks || marksPerQ);
        }
      });

      const passed = score >= activeTest.passingMarks;
      const attempt = await submitTestAttempt({
        testId: activeTest.id,
        courseId: course.id,
        score,
        totalMarks: total,
        passed,
        answers: testAnswers
      });

      setTestResult({ score, totalMarks: total, passed });
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingTest(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col">
      {/* Top Bar */}
      <header className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActivePage('learning-studio-dashboard')}
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-px bg-slate-800" />
          <h1 className="text-sm font-black truncate max-w-md">{course.title}</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <span className="text-xs font-bold text-indigo-400 block">{enrollment.progressPercent || 0}% Completed</span>
            <span className="text-[10px] text-slate-400">Keep up the great work!</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-indigo-600 font-bold flex items-center justify-center text-xs">
            {enrollment.progressPercent || 0}%
          </div>
        </div>
      </header>

      {/* Main Learning Workspace */}
      <div className="flex-grow flex flex-col lg:flex-row overflow-hidden">
        {/* Left Content Area */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-6">
          {activeTest ? (
            /* Test / Quiz Modal View */
            <div className="bg-slate-950 rounded-3xl p-8 border border-slate-800 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="text-xs font-bold text-amber-400 uppercase">Chapter Assessment Quiz</span>
                  <h2 className="text-xl font-black mt-1">{activeTest.title}</h2>
                </div>
                <button onClick={() => setActiveTest(null)} className="p-2 bg-slate-900 rounded-xl hover:bg-slate-800">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {testResult ? (
                <div className="text-center py-12 space-y-6">
                  <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center font-black text-2xl ${testResult.passed ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'}`}>
                    {testResult.score} / {testResult.totalMarks}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">{testResult.passed ? 'Congratulations, You Passed! 🎉' : 'Needs More Practice'}</h3>
                    <p className="text-xs text-slate-400 mt-2">Passing score: {activeTest.passingMarks} marks.</p>
                  </div>
                  <button onClick={() => { setActiveTest(null); setTestResult(null); setTestAnswers({}); }} className="px-8 py-3 bg-indigo-600 text-white font-bold text-xs rounded-xl">
                    Back to Lessons
                  </button>
                </div>
              ) : (
                <div className="space-y-8">
                  {activeTest.questions?.map((q: any, qIdx: number) => (
                    <div key={q.id} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
                      <h4 className="text-sm font-bold">Q{qIdx + 1}. {q.questionText}</h4>
                      <div className="space-y-2">
                        {q.options?.map((opt: string, oIdx: number) => (
                          <label 
                            key={oIdx} 
                            className={`flex items-center gap-3 p-3.5 rounded-xl border text-xs font-medium cursor-pointer transition ${testAnswers[q.id] === oIdx ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'}`}
                          >
                            <input 
                              type="radio" 
                              name={`question-${q.id}`} 
                              checked={testAnswers[q.id] === oIdx} 
                              onChange={() => setTestAnswers({ ...testAnswers, [q.id]: oIdx })} 
                              className="hidden" 
                            />
                            <span className={`w-5 h-5 rounded-full border flex items-center justify-center font-bold text-[10px] ${testAnswers[q.id] === oIdx ? 'border-indigo-400 bg-indigo-600 text-white' : 'border-slate-700 bg-slate-900 text-slate-400'}`}>
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={handleTestSubmit}
                    disabled={submittingTest}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-lg transition"
                  >
                    {submittingTest ? 'Evaluating Test...' : 'Submit Assessment Quiz'}
                  </button>
                </div>
              )}
            </div>
          ) : activeLesson ? (
            /* Regular Lesson View */
            <div className="space-y-6">
              <div className="bg-slate-950 rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{activeLesson.type} lesson</span>
                  <button
                    onClick={() => handleToggleComplete(activeLesson.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${completedLessons.includes(activeLesson.id) ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'}`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{completedLessons.includes(activeLesson.id) ? 'Completed' : 'Mark as Completed'}</span>
                  </button>
                </div>

                <h2 className="text-2xl font-black">{activeLesson.title}</h2>

                {/* Video Player Embed */}
                {activeLesson.type === 'video' && activeLesson.videoUrls && activeLesson.videoUrls.length > 0 && (
                  <div className="space-y-4">
                    {activeLesson.videoUrls.map((url, vIdx) => {
                      let embedUrl = url;
                      if (url.includes('youtube.com/watch?v=')) {
                        embedUrl = url.replace('watch?v=', 'embed/');
                      } else if (url.includes('youtu.be/')) {
                        embedUrl = url.replace('youtu.be/', 'www.youtube.com/embed/');
                      }
                      return (
                        <div key={vIdx} className="w-full aspect-video rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-xl">
                          <iframe src={embedUrl} title={`Video ${vIdx}`} className="w-full h-full" allowFullScreen />
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* PDF Viewer / Link */}
                {activeLesson.type === 'pdf' && activeLesson.pdfUrl && (
                  <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 space-y-4 text-center">
                    <FileText className="w-12 h-12 text-indigo-400 mx-auto" />
                    <h3 className="text-sm font-bold">Study PDF Document Available</h3>
                    <a
                      href={activeLesson.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                    >
                      <span>Open PDF Document</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}

                {/* Notes Content */}
                {activeLesson.notesContent && (
                  <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed bg-slate-900 p-6 rounded-2xl border border-slate-800">
                    <div className="whitespace-pre-wrap">{activeLesson.notesContent}</div>
                  </div>
                )}

                {/* External Resources */}
                {activeLesson.externalLinks && activeLesson.externalLinks.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-slate-800">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Reference Links</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeLesson.externalLinks.map((link, lIdx) => (
                        <a
                          key={lIdx}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-4 bg-slate-900 hover:bg-slate-800/80 rounded-xl border border-slate-800 flex items-center justify-between text-xs font-bold transition"
                        >
                          <span className="truncate">{link.title}</span>
                          <ExternalLink className="w-4 h-4 text-indigo-400 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-20 text-slate-400">Select a lesson from the sidebar to begin learning.</div>
          )}
        </div>

        {/* Right Sidebar Curriculum */}
        <div className="w-full lg:w-96 bg-slate-950 border-l border-slate-800 p-6 overflow-y-auto space-y-6 shrink-0">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Course Curriculum</h3>
            <p className="text-xs text-indigo-400 font-bold mt-1">{modules.length} Modules • {lessons.length} Lessons</p>
          </div>

          <div className="space-y-4">
            {modules.map((module, mIdx) => {
              const modLessons = lessons.filter(l => l.moduleId === module.id).sort((a, b) => a.orderIndex - b.orderIndex);
              const modTest = tests.find(t => t.moduleId === module.id);
              return (
                <div key={module.id} className="space-y-2">
                  <div className="text-xs font-black text-slate-300 uppercase tracking-wider">
                    {mIdx + 1}. {module.title}
                  </div>
                  <div className="space-y-1">
                    {modLessons.map(lesson => {
                      const isSelected = activeLesson?.id === lesson.id && !activeTest;
                      const isCompleted = completedLessons.includes(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => { setActiveTest(null); setActiveLessonId(lesson.id); }}
                          className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center justify-between cursor-pointer ${isSelected ? 'bg-indigo-600 text-white shadow' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                            )}
                            <span className="truncate">{lesson.title}</span>
                          </div>
                          <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded shrink-0 ${isSelected ? 'bg-indigo-700 text-white' : 'bg-slate-800 text-slate-400'}`}>
                            {lesson.type}
                          </span>
                        </button>
                      );
                    })}

                    {modTest && (
                      <button
                        onClick={() => setActiveTest(modTest)}
                        className="w-full text-left p-3 rounded-xl text-xs font-bold bg-amber-950/40 hover:bg-amber-900/40 text-amber-300 border border-amber-600/40 transition flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <Award className="w-4 h-4 text-amber-400 shrink-0" />
                          <span className="truncate">{modTest.title}</span>
                        </div>
                        <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-amber-900/60 text-amber-200 shrink-0">Quiz</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
