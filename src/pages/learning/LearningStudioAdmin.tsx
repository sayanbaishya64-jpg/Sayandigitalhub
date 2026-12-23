import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  GraduationCap, BookOpen, Plus, Trash2, Edit, Save, X, Sparkles, 
  Video, FileText, Award, ShieldAlert, CheckCircle2, ArrowLeft, ArrowRight, UploadCloud 
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { uploadImageToCloudinary } from '../../lib/cloudinary';

interface LearningStudioAdminProps {
  setActivePage: (page: string) => void;
}

export const LearningStudioAdmin: React.FC<LearningStudioAdminProps> = ({ setActivePage }) => {
  const { 
    currentUser, learningCourses, addLearningCourse, updateLearningCourse, deleteLearningCourse,
    learningModules, addLearningModule, deleteLearningModule,
    learningLessons, addLearningLesson, deleteLearningLesson,
    learningTests, addLearningTest, deleteLearningTest
  } = useApp();

  const [activeTab, setActiveTab] = useState<'courses' | 'modules' | 'lessons' | 'tests' | 'ai-assistant'>('courses');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(learningCourses[0]?.id || '');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');

  // Course Form State
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseCategory, setCourseCategory] = useState('Govt Exam Preparation');
  const [courseDifficulty, setCourseDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [courseLang, setCourseLang] = useState<'English' | 'Bengali' | 'Both'>('Both');
  const [courseThumbnail, setCourseThumbnail] = useState('');
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [thumbnailError, setThumbnailError] = useState('');
  const [courseInstructor, setCourseInstructor] = useState('Sayan Digital Hub Expert');

  // Module Form State
  const [moduleTitle, setModuleTitle] = useState('');

  // Lesson Form State
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonType, setLessonType] = useState<'video' | 'pdf' | 'notes' | 'resource' | 'test'>('video');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonPdfUrl, setLessonPdfUrl] = useState('');
  const [lessonNotes, setLessonNotes] = useState('');

  // Test Form State
  const [testTitle, setTestTitle] = useState('');
  const [testPassingMarks, setTestPassingMarks] = useState(40);
  const [testTotalMarks, setTestTotalMarks] = useState(100);
  const [testTimeLimit, setTestTimeLimit] = useState(30);
  const [testQuestions, setTestQuestions] = useState<any[]>([
    { questionText: '', options: ['', '', '', ''], correctAnswerIndex: 0, marks: 10 }
  ]);

  // AI Assistant State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuccess, setAiSuccess] = useState('');
  const [aiError, setAiError] = useState('');

  if (!currentUser || !currentUser.role?.toLowerCase().includes('admin')) {
    return (
      <div className="max-w-md mx-auto my-20 bg-white dark:bg-[#111827] p-8 rounded-3xl shadow-xl text-center space-y-4 border border-slate-200 dark:border-[#263449]">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Administrator Access Required</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">You must be logged in as an Admin or Super Admin to access the Course Creator studio.</p>
        <button onClick={() => setActivePage('learning-studio')} className="px-6 py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl">
          Back to Learning Studio
        </button>
      </div>
    );
  }

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle) return;
    await addLearningCourse({
      title: courseTitle,
      description: courseDesc,
      category: courseCategory,
      difficulty: courseDifficulty,
      language: courseLang,
      thumbnailUrl: courseThumbnail,
      instructorName: courseInstructor,
      status: 'published'
    });
    setCourseTitle('');
    setCourseDesc('');
    setCourseThumbnail('');
    setThumbnailError('');
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setThumbnailError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    setUploadingThumbnail(true);
    setThumbnailError('');
    try {
      const uploadRes = await uploadImageToCloudinary(file, { folder: 'sayan_digital_hub/courses' });
      setCourseThumbnail(uploadRes.url);
    } catch (err: any) {
      setThumbnailError(err?.message || 'Failed to upload thumbnail image.');
    } finally {
      setUploadingThumbnail(false);
      e.target.value = '';
    }
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !moduleTitle) return;
    const count = learningModules.filter(m => m.courseId === selectedCourseId).length;
    await addLearningModule({
      courseId: selectedCourseId,
      title: moduleTitle,
      orderIndex: count + 1
    });
    setModuleTitle('');
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !selectedModuleId || !lessonTitle) return;
    const count = learningLessons.filter(l => l.moduleId === selectedModuleId).length;
    await addLearningLesson({
      courseId: selectedCourseId,
      moduleId: selectedModuleId,
      title: lessonTitle,
      type: lessonType,
      videoUrls: lessonVideoUrl ? [lessonVideoUrl] : [],
      pdfUrl: lessonPdfUrl,
      notesContent: lessonNotes,
      orderIndex: count + 1
    });
    setLessonTitle('');
    setLessonVideoUrl('');
    setLessonPdfUrl('');
    setLessonNotes('');
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !testTitle) return;
    await addLearningTest({
      courseId: selectedCourseId,
      moduleId: selectedModuleId || undefined,
      title: testTitle,
      passingMarks: Number(testPassingMarks),
      totalMarks: Number(testTotalMarks),
      timeLimitMinutes: Number(testTimeLimit),
      questions: testQuestions
    });
    setTestTitle('');
  };

  const handleGenerateWithAi = async () => {
    if (!aiPrompt) return;
    setAiLoading(true);
    setAiSuccess('');
    setAiError('');
    try {
      const apiKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
      if (!apiKey) {
        throw new Error('Gemini API key is not configured (VITE_GEMINI_API_KEY). Please create courses manually or configure a backend proxy.');
      }
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Create a professional course outline for Sayan Digital Hub Learning Studio based on this prompt: "${aiPrompt}". 
        Return a strict JSON object with fields: 
        {
          "title": "Course Title",
          "description": "Detailed description",
          "category": "Category name",
          "difficulty": "Beginner|Intermediate|Advanced",
          "language": "English|Bengali|Both",
          "instructorName": "Instructor Name",
          "modules": [
            {
              "title": "Module Title",
              "lessons": [
                { "title": "Lesson Title", "type": "video|notes|pdf", "notesContent": "Detailed educational notes or video summary" }
              ],
              "test": {
                "title": "Module Quiz",
                "questions": [
                  { "questionText": "Question text?", "options": ["A", "B", "C", "D"], "correctAnswerIndex": 0, "marks": 10 }
                ]
              }
            }
          ]
        }`,
      });

      const text = response.text || '';
      const jsonStart = text.indexOf('{');
      const jsonEnd = text.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const parsed = JSON.parse(text.substring(jsonStart, jsonEnd + 1));
        
        // Add course
        await addLearningCourse({
          title: parsed.title,
          description: parsed.description,
          category: parsed.category || 'Govt Exams',
          difficulty: parsed.difficulty || 'Intermediate',
          language: parsed.language || 'Both',
          instructorName: parsed.instructorName || 'SDH AI Expert',
          thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
          status: 'published'
        });

        setAiSuccess('Course successfully generated by Gemini AI!');
        setAiPrompt('');
      } else {
        throw new Error('Could not parse AI response JSON');
      }
    } catch (e: any) {
      console.error(e);
      setAiError(e?.message || 'Failed to generate course with AI.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <span className="bg-indigo-500/20 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            SDH Course Creator & Admin
          </span>
          <h1 className="text-3xl font-black mt-2">Manage Learning Studio</h1>
          <p className="text-slate-300 text-sm mt-1">Create unlimited professional courses, modules, lessons, quizzes, and generate AI courses.</p>
        </div>
        <button
          onClick={() => setActivePage('learning-studio')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl shadow transition text-xs flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>View Learning Studio</span>
        </button>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 bg-white dark:bg-[#111827] p-3 rounded-2xl border border-slate-200 dark:border-[#263449]">
        <button
          onClick={() => setActiveTab('courses')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === 'courses' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-[#172033] text-slate-600 dark:text-slate-300'}`}
        >
          1. Courses ({learningCourses.length})
        </button>
        <button
          onClick={() => setActiveTab('modules')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === 'modules' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-[#172033] text-slate-600 dark:text-slate-300'}`}
        >
          2. Modules ({learningModules.length})
        </button>
        <button
          onClick={() => setActiveTab('lessons')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === 'lessons' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-[#172033] text-slate-600 dark:text-slate-300'}`}
        >
          3. Lessons ({learningLessons.length})
        </button>
        <button
          onClick={() => setActiveTab('tests')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === 'tests' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-[#172033] text-slate-600 dark:text-slate-300'}`}
        >
          4. Quizzes & Tests ({learningTests.length})
        </button>
        <button
          onClick={() => setActiveTab('ai-assistant')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 ${activeTab === 'ai-assistant' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-[#172033] text-purple-600 dark:text-purple-400'}`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Course Generator</span>
        </button>
      </div>

      {/* Tab 1: Courses */}
      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-[#111827] p-6 rounded-3xl border border-slate-200 dark:border-[#263449] shadow-sm space-y-6">
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">Create New Course</h2>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={e => setCourseTitle(e.target.value)}
                  placeholder="e.g. Advanced WBCS Prelims Masterclass"
                  className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={courseDesc}
                  onChange={e => setCourseDesc(e.target.value)}
                  placeholder="Course overview and syllabus..."
                  className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <input
                    type="text"
                    value={courseCategory}
                    onChange={e => setCourseCategory(e.target.value)}
                    className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Difficulty</label>
                  <select
                    value={courseDifficulty}
                    onChange={e => setCourseDifficulty(e.target.value as any)}
                    className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Course Thumbnail Image</label>

                <label className="w-full flex items-center justify-center p-3 border-2 border-dashed border-indigo-300 dark:border-indigo-700/60 hover:border-indigo-500 bg-slate-50 dark:bg-[#172033] hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 rounded-xl cursor-pointer transition text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  <UploadCloud className="w-4 h-4 mr-2 shrink-0" />
                  <span>{uploadingThumbnail ? 'Uploading Image...' : 'Upload Thumbnail Image (PNG, JPG, WebP)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingThumbnail}
                    onChange={handleThumbnailUpload}
                    className="hidden"
                  />
                </label>

                <input
                  type="text"
                  value={courseThumbnail}
                  onChange={e => setCourseThumbnail(e.target.value)}
                  placeholder="Or paste image URL: https://images.unsplash.com/..."
                  className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                />

                {thumbnailError && (
                  <p className="text-[11px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/40 p-2 rounded-lg">{thumbnailError}</p>
                )}

                {courseThumbnail && (
                  <div className="flex items-center justify-between gap-3 p-2 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl">
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={courseThumbnail} alt="Course thumbnail preview" className="w-14 h-10 object-cover rounded-lg border border-slate-200 dark:border-slate-700 shrink-0" />
                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">Image ready</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCourseThumbnail('')}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition shrink-0"
                      title="Remove thumbnail"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <button type="submit" className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition">
                Create Course
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">Existing Courses ({learningCourses.length})</h2>
            <div className="space-y-3">
              {learningCourses.map(course => (
                <div key={course.id} className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-[#263449] shadow-sm flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 px-2 py-0.5 rounded uppercase">
                      {course.category}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{course.title}</h3>
                    <p className="text-xs text-slate-500">Instructor: {course.instructorName} • Level: {course.difficulty}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedCourseId(course.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${selectedCourseId === course.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
                    >
                      {selectedCourseId === course.id ? 'Selected' : 'Select'}
                    </button>
                    <button
                      onClick={() => deleteLearningCourse(course.id)}
                      className="p-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 hover:bg-rose-100 rounded-xl transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Modules */}
      {activeTab === 'modules' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-[#111827] p-6 rounded-3xl border border-slate-200 dark:border-[#263449] shadow-sm space-y-6">
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">Add Module</h2>
            <form onSubmit={handleCreateModule} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Select Course</label>
                <select
                  value={selectedCourseId}
                  onChange={e => setSelectedCourseId(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                >
                  {learningCourses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Module Title</label>
                <input
                  type="text"
                  required
                  value={moduleTitle}
                  onChange={e => setModuleTitle(e.target.value)}
                  placeholder="e.g. Module 1: Ancient Indian History"
                  className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                />
              </div>

              <button type="submit" className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition">
                Add Module
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">Modules in Selected Course</h2>
            <div className="space-y-3">
              {learningModules.filter(m => m.courseId === selectedCourseId).map(mod => (
                <div key={mod.id} className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-[#263449] shadow-sm flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{mod.title}</h3>
                  <button onClick={() => deleteLearningModule(mod.id)} className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Lessons */}
      {activeTab === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-[#111827] p-6 rounded-3xl border border-slate-200 dark:border-[#263449] shadow-sm space-y-6">
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">Add Lesson</h2>
            <form onSubmit={handleCreateLesson} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Select Module</label>
                <select
                  value={selectedModuleId}
                  onChange={e => setSelectedModuleId(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                >
                  <option value="">Select Module</option>
                  {learningModules.filter(m => m.courseId === selectedCourseId).map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Lesson Title</label>
                <input
                  type="text"
                  required
                  value={lessonTitle}
                  onChange={e => setLessonTitle(e.target.value)}
                  placeholder="e.g. Indus Valley Civilization"
                  className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Lesson Type</label>
                <select
                  value={lessonType}
                  onChange={e => setLessonType(e.target.value as any)}
                  className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                >
                  <option value="video">Video Lecture</option>
                  <option value="pdf">PDF Document</option>
                  <option value="notes">Study Notes</option>
                </select>
              </div>

              {lessonType === 'video' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">YouTube Video URL</label>
                  <input
                    type="url"
                    value={lessonVideoUrl}
                    onChange={e => setLessonVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                  />
                </div>
              )}

              {lessonType === 'pdf' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">PDF File URL</label>
                  <input
                    type="url"
                    value={lessonPdfUrl}
                    onChange={e => setLessonPdfUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                  />
                </div>
              )}

              {lessonType === 'notes' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Detailed Study Notes Content</label>
                  <textarea
                    rows={4}
                    value={lessonNotes}
                    onChange={e => setLessonNotes(e.target.value)}
                    placeholder="Write detailed notes here..."
                    className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                  />
                </div>
              )}

              <button type="submit" className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition">
                Add Lesson
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">Lessons in Selected Module</h2>
            <div className="space-y-3">
              {learningLessons.filter(l => l.moduleId === selectedModuleId).map(lesson => (
                <div key={lesson.id} className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-[#263449] shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase">{lesson.type}</span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{lesson.title}</h3>
                  </div>
                  <button onClick={() => deleteLearningLesson(lesson.id)} className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Quizzes & Tests */}
      {activeTab === 'tests' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-[#111827] p-6 rounded-3xl border border-slate-200 dark:border-[#263449] shadow-sm space-y-6">
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">Create Chapter Quiz</h2>
            <form onSubmit={handleCreateTest} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Quiz Title</label>
                <input
                  type="text"
                  required
                  value={testTitle}
                  onChange={e => setTestTitle(e.target.value)}
                  placeholder="e.g. Ancient History Practice Test"
                  className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Total Marks</label>
                  <input
                    type="number"
                    value={testTotalMarks}
                    onChange={e => setTestTotalMarks(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Passing Marks</label>
                  <input
                    type="number"
                    value={testPassingMarks}
                    onChange={e => setTestPassingMarks(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <button type="submit" className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition">
                Save Quiz
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">Existing Quizzes</h2>
            <div className="space-y-3">
              {learningTests.filter(t => t.courseId === selectedCourseId).map(test => (
                <div key={test.id} className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-[#263449] shadow-sm flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{test.title}</h3>
                    <p className="text-xs text-slate-500">Total Marks: {test.totalMarks} • Passing: {test.passingMarks}</p>
                  </div>
                  <button onClick={() => deleteLearningTest(test.id)} className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: AI Assistant */}
      {activeTab === 'ai-assistant' && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-[#111827] p-8 rounded-3xl border border-slate-200 dark:border-[#263449] shadow-xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">Gemini AI Course Assistant</h2>
              <p className="text-xs text-slate-500">Generate a complete course structure, modules, lessons, and quizzes instantly.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Enter Course Topic & Target Exam</label>
              <textarea
                rows={4}
                value={aiPrompt}
                onChange={e => setAiPrompt(e.target.value)}
                placeholder="e.g. West Bengal Police Constable Exam Preparation covering Arithmetic, Reasoning, General Knowledge, and English grammar..."
                className="w-full p-4 bg-slate-50 dark:bg-[#172033] border border-slate-200 dark:border-[#263449] rounded-2xl text-xs outline-none focus:border-purple-600 transition"
              />
            </div>

            {aiError && (
              <p className="text-xs text-rose-600 font-bold bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl">{aiError}</p>
            )}

            {aiSuccess && (
              <p className="text-xs text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl">{aiSuccess}</p>
            )}

            <button
              onClick={handleGenerateWithAi}
              disabled={aiLoading || !aiPrompt}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{aiLoading ? 'Generating Course with Gemini AI...' : 'Generate Course Instantly'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
