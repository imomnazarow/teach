"use client";

import { useState, useEffect } from "react";

// Kurslar uchun fallback ma'lumotlar (agar bazada hech narsa bo'lmasa)
const FALLBACK_COURSES = [
  {
    id: 1,
    title: "Full-Stack Web Dasturlash (Next.js & Laravel)",
    category: "Dasturlash",
    price: 1200000,
    rating: 4.9,
    reviews: 124,
    duration: "6 oy",
    lessons_count: 72,
    mentor_name: "Anvar Soliyev",
    difficulty: "O'rta",
    badge: "Ommabop",
    color: "from-violet-500 to-indigo-600"
  },
  {
    id: 2,
    title: "UX/UI Dizayn Asoslari va Figma",
    category: "Dizayn",
    price: 950000,
    rating: 4.8,
    reviews: 89,
    duration: "3 oy",
    lessons_count: 36,
    mentor_name: "Madina Karimova",
    difficulty: "Boshlang'ich",
    badge: "Yangi",
    color: "from-pink-500 to-rose-600"
  }
];

const CATEGORIES = ["Barchasi", "Dasturlash", "Dizayn", "Marketing", "Biznes"];
const API_URL = "http://localhost:8000/api/v1";

interface Lesson {
  id: number;
  title: string;
  description: string;
  video_url: string;
  duration: string;
  is_preview: boolean;
  order: number;
}

interface Section {
  id: number;
  title: string;
  order: number;
  lessons: Lesson[];
}

interface Course {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  difficulty: string;
  duration: string;
  mentor_id: number;
  mentor_name: string;
  badge: string | null;
  image_path: string | null;
  sections?: Section[];
}

interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function Home() {
  // Haqiqiy API dan kelgan kurslar
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Barchasi");
  
  // Kurs tafsilotlari (Detail Modal)
  const [detailCourse, setDetailCourse] = useState<Course | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  
  // Sotib olish modal
  const [checkoutCourse, setCheckoutCourse] = useState<Course | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"payme" | "click" | null>(null);
  const [purchaseStep, setPurchaseStep] = useState<"details" | "success">("details");
  
  // Dars tomosha qilish oynasi (Course Viewer)
  const [activeView, setActiveView] = useState<"catalog" | "viewer">("catalog");
  const [viewingCourse, setViewingCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  // User Auth state'lari
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Mentor uchun yangi kurs yaratish modal
  const [isCreateCourseOpen, setIsCreateCourseOpen] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseDesc, setNewCourseDesc] = useState("");
  const [newCoursePrice, setNewCoursePrice] = useState("900000");
  const [newCourseCategory, setNewCourseCategory] = useState("Dasturlash");
  const [newCourseDuration, setNewCourseDuration] = useState("3 oy");
  const [newCourseDifficulty, setNewCourseDifficulty] = useState("O'rta");
  const [newCourseBadge, setNewCourseBadge] = useState("");
  const [createCourseError, setCreateCourseError] = useState("");

  // Mentor uchun Bo'lim va Dars qo'shish state'lari (Course Detail ichida)
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newLessonDesc, setNewLessonDesc] = useState("");
  const [newLessonDuration, setNewLessonDuration] = useState("10:00");
  const [newLessonVideo, setNewLessonVideo] = useState("");
  const [newLessonPreview, setNewLessonPreview] = useState(false);
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
  
  // Auth Form inputlari
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerRole, setRegisterRole] = useState("student");
  const [registerError, setRegisterError] = useState("");

  // Foydalanuvchi sotib olgan kurslar ro'yxati
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<number[]>([]);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  // Sahifa yuklanganda ma'lumotlarni olish
  useEffect(() => {
    fetchCourses();
    const token = localStorage.getItem("token");
    if (token) {
      fetchUserProfile(token);
      fetchMyEnrollments(token);
    }
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/courses`);
      const data = await response.json();
      if (data.status === "success" && data.courses) {
        setCourses(data.courses);
      }
    } catch (err) {
      console.error("Courses fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async (token: string) => {
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json"
        }
      });
      const data = await response.json();
      if (data.status === "success" && data.user) {
        setCurrentUser(data.user);
      } else {
        localStorage.removeItem("token");
      }
    } catch (err) {
      console.error("User profile load error:", err);
    }
  };

  const fetchMyEnrollments = async (token: string) => {
    try {
      const response = await fetch(`${API_URL}/courses/my/enrollments`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json"
        }
      });
      const data = await response.json();
      if (data.status === "success" && data.enrolled_course_ids) {
        setEnrolledCourseIds(data.enrolled_course_ids);
      }
    } catch (err) {
      console.error("Enrollments fetch error:", err);
    }
  };

  const fetchCourseDetails = async (id: number, openModal = true) => {
    setDetailLoading(true);
    try {
      const response = await fetch(`${API_URL}/courses/${id}`);
      const data = await response.json();
      if (data.status === "success" && data.course) {
        if (openModal) {
          setDetailCourse(data.course);
        }
        if (viewingCourse && viewingCourse.id === id) {
          setViewingCourse(data.course);
        }
      }
    } catch (err) {
      console.error("Course detail fetch error:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await response.json();
      if (response.ok && data.status === "success") {
        localStorage.setItem("token", data.authorisation.token);
        setCurrentUser(data.user);
        fetchMyEnrollments(data.authorisation.token);
        setIsLoginOpen(false);
        setLoginEmail("");
        setLoginPassword("");
      } else {
        setLoginError(data.message || "Email yoki parol noto'g'ri");
      }
    } catch (err) {
      setLoginError("Serverga ulanishda xatolik yuz berdi");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError("");
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          name: registerName,
          email: registerEmail,
          password: registerPassword,
          role: registerRole
        })
      });
      const data = await response.json();
      if (response.ok && data.status === "success") {
        localStorage.setItem("token", data.authorisation.token);
        setCurrentUser(data.user);
        fetchMyEnrollments(data.authorisation.token);
        setIsRegisterOpen(false);
        setRegisterName("");
        setRegisterEmail("");
        setRegisterPassword("");
      } else {
        if (data.errors) {
          const firstError = Object.values(data.errors)[0] as string[];
          setRegisterError(firstError[0]);
        } else {
          setRegisterError(data.message || "Ro'yxatdan o'tishda xatolik");
        }
      }
    } catch (err) {
      setRegisterError("Serverga ulanishda xatolik yuz berdi");
    }
  };

  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json"
        }
      });
    } catch (err) {}
    localStorage.removeItem("token");
    setCurrentUser(null);
    setEnrolledCourseIds([]);
    setIsProfileOpen(false);
    setActiveView("catalog");
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateCourseError("");
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/courses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json"
        },
        body: JSON.stringify({
          title: newCourseTitle,
          description: newCourseDesc,
          price: parseInt(newCoursePrice),
          category: newCourseCategory,
          duration: newCourseDuration,
          difficulty: newCourseDifficulty,
          badge: newCourseBadge || null
        })
      });
      const data = await response.json();
      if (response.ok && data.status === "success") {
        setIsCreateCourseOpen(false);
        setNewCourseTitle("");
        setNewCourseDesc("");
        fetchCourses();
      } else {
        setCreateCourseError(data.message || "Kursni yaratishda xatolik yuz berdi");
      }
    } catch (err) {
      setCreateCourseError("Server bilan aloqa uzildi");
    }
  };

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailCourse) return;
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_URL}/courses/${detailCourse.id}/sections`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json"
        },
        body: JSON.stringify({
          title: newSectionTitle,
          order: (detailCourse.sections?.length || 0) + 1
        })
      });
      if (response.ok) {
        setNewSectionTitle("");
        fetchCourseDetails(detailCourse.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSectionId || !detailCourse) return;
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_URL}/sections/${selectedSectionId}/lessons`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json"
        },
        body: JSON.stringify({
          title: newLessonTitle,
          description: newLessonDesc,
          video_url: newLessonVideo || "courses/default/lesson.mp4",
          duration: newLessonDuration,
          is_preview: newLessonPreview,
          order: 1
        })
      });
      if (response.ok) {
        setNewLessonTitle("");
        setNewLessonDesc("");
        setNewLessonVideo("");
        setNewLessonPreview(false);
        setSelectedSectionId(null);
        fetchCourseDetails(detailCourse.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Kurs sotib olish oynasi ochilishi
  const handleBuyClick = (course: Course) => {
    if (!currentUser) {
      setIsLoginOpen(true);
      return;
    }
    setCheckoutCourse(course);
    setPurchaseStep("details");
    setPaymentMethod(null);
  };

  const handleCheckout = async () => {
    if (!paymentMethod || !checkoutCourse) return;
    setIsCheckoutLoading(true);
    setCheckoutError("");
    const token = localStorage.getItem("token");
    if (!token) {
      setIsCheckoutLoading(false);
      setIsLoginOpen(true);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/payments/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json"
        },
        body: JSON.stringify({
          course_id: checkoutCourse.id,
          payment_method: paymentMethod
        })
      });

      const data = await response.json();

      if (response.ok && data.status === "success" && data.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        setCheckoutError(data.message || "To'lovni boshlashda xatolik yuz berdi");
      }
    } catch (err) {
      setCheckoutError("Serverga ulanishda xatolik yuz berdi");
    } finally {
      setIsCheckoutLoading(false);
    }
  };

  // Kurs darslarini ko'rish (Viewer mode)
  const startWatching = (course: Course) => {
    setViewingCourse(course);
    // Birinchi darsni tanlash
    if (course.sections && course.sections.length > 0 && course.sections[0].lessons.length > 0) {
      setActiveLesson(course.sections[0].lessons[0]);
    } else {
      setActiveLesson(null);
    }
    setDetailCourse(null);
    setActiveView("viewer");
  };

  // Kurslar ro'yxatini filtrlash
  const displayCourses = courses.length > 0 ? courses : (FALLBACK_COURSES as unknown as Course[]);
  const filteredCourses = displayCourses.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          course.mentor_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "Barchasi" || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatPrice = (price: number) => {
    return price.toLocaleString("uz-UZ") + " UZS";
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-teal-500 selection:text-black">
      
      {/* Dynamic Background Gradients */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-48 right-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <button onClick={() => setActiveView("catalog")} className="flex items-center gap-2 text-2xl font-bold tracking-tight bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent cursor-pointer">
              Teach.uz
            </button>
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
              <button onClick={() => setActiveView("catalog")} className="hover:text-white transition-colors">Katalog</button>
              {currentUser?.role === "mentor" && (
                <button 
                  onClick={() => setIsCreateCourseOpen(true)}
                  className="px-3 py-1 rounded bg-teal-500/10 text-teal-400 font-semibold border border-teal-500/25 hover:bg-teal-500/20 transition-all text-xs"
                >
                  + Yangi Kurs
                </button>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {currentUser ? (
              <div className="relative">
                <button 
                  onClick={() => setIsProfileOpen(!isProfileOpen)} 
                  className="w-10 h-10 rounded-full bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center font-bold text-white border border-white/20 hover:scale-105 transition-transform"
                >
                  {currentUser.name.substring(0, 2).toUpperCase()}
                </button>
                {isProfileOpen && (
                  <div className="absolute right-0 mt-3 w-64 rounded-xl bg-zinc-900 border border-white/10 p-4 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center gap-3 border-b border-white/5 pb-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-semibold text-teal-400">
                        {currentUser.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm">{currentUser.name}</h4>
                        <p className="text-xs text-zinc-500">{currentUser.email}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-zinc-400">
                        <span>Rol:</span>
                        <span className="font-semibold text-teal-400 capitalize">{currentUser.role}</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Hisob balansi:</span>
                        <span className="font-medium text-white">450,000 UZS</span>
                      </div>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="mt-4 w-full py-2 bg-white/5 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-xs font-semibold transition-colors text-center border border-white/5 hover:border-red-500/20"
                    >
                      Tizimdan chiqish
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex gap-3">
                <button 
                  onClick={() => setIsLoginOpen(true)} 
                  className="px-4 py-1.5 rounded-full text-xs font-semibold border border-white/10 hover:bg-white/5 transition-colors"
                >
                  Kirish
                </button>
                <button 
                  onClick={() => setIsRegisterOpen(true)} 
                  className="px-4 py-1.5 rounded-full text-xs font-semibold bg-white text-black hover:bg-zinc-200 transition-colors"
                >
                  Ro'yxatdan o'tish
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main View Manager */}
      {activeView === "catalog" ? (
        <>
          {/* Hero Section */}
          <section className="relative max-w-7xl mx-auto px-6 pt-20 pb-16 text-center flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-6 border border-indigo-500/20">
              ⚡ LMS Courses Microservice & Multi-role Management Active
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl leading-tight md:leading-none">
              Dasturlash va Dizaynni <br />
              <span className="bg-gradient-to-r from-teal-400 via-emerald-400 to-indigo-500 bg-clip-text text-transparent">
                Professional
              </span> darajada o'rganing
            </h1>
            <p className="mt-6 text-zinc-400 text-lg md:text-xl max-w-2xl leading-relaxed">
              Mustaqil ishlovchi Course va Auth mikroservislari arxitekturasidagi LMS platformasi. Mentorlar kurs qo'shishi, o'quvchilar esa preview darslarni ko'rishi mumkin.
            </p>

            {/* Search and Action area */}
            <div className="mt-10 w-full max-w-lg flex flex-col sm:flex-row items-center gap-3">
              <div className="relative w-full">
                <span className="absolute inset-y-0 left-4 flex items-center text-zinc-500">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                </span>
                <input 
                  type="text" 
                  placeholder="Kurslar yoki o'qituvchilar bo'yicha qidirish..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-12 pl-12 pr-4 bg-zinc-900/50 backdrop-blur border border-white/10 rounded-full focus:outline-none focus:border-teal-500 text-sm placeholder-zinc-500 transition-colors text-white"
                />
              </div>
            </div>
          </section>

          {/* Courses Catalog Section */}
          <section className="max-w-7xl mx-auto px-6 py-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Katalogdagi Kurslarimiz</h2>
                <p className="text-zinc-400 mt-2">Professional darajadagi darslar ketma-ketligi va rejalari.</p>
              </div>
              
              {/* Category Tabs */}
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                      selectedCategory === cat 
                        ? "bg-teal-500 border-teal-500 text-black" 
                        : "bg-zinc-900 border-white/5 text-zinc-400 hover:text-white hover:border-white/10"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Courses Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-80 rounded-2xl bg-zinc-900 animate-pulse border border-white/5"></div>
                ))}
              </div>
            ) : filteredCourses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredCourses.map((course) => (
                  <div 
                    key={course.id}
                    onClick={() => fetchCourseDetails(course.id)}
                    className="group relative flex flex-col justify-between rounded-2xl bg-zinc-900/50 border border-white/10 overflow-hidden hover:border-white/20 transition-all hover:-translate-y-1 shadow-2xl cursor-pointer"
                  >
                    {/* Course Header Banner */}
                    <div className={`h-40 bg-gradient-to-br from-zinc-800 to-zinc-900 p-6 relative flex flex-col justify-between`}>
                      <div className="flex justify-between items-start">
                        <span className="px-2.5 py-1 rounded-md bg-teal-500/20 backdrop-blur text-teal-400 text-[10px] font-bold tracking-wide uppercase border border-teal-500/20">
                          {course.category}
                        </span>
                        {course.badge && (
                          <span className="px-2.5 py-1 rounded-md bg-white text-black text-[10px] font-bold uppercase shadow-lg">
                            {course.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-bold text-white leading-snug drop-shadow-md">{course.title}</h3>
                    </div>

                    {/* Course Info */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-4">
                        {/* Mentor Details */}
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center font-bold text-xs text-white">
                            {course.mentor_name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-white leading-none">{course.mentor_name}</div>
                            <div className="text-xs text-zinc-500 mt-1">LMS Platform Mentor</div>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-2 border-y border-white/5 py-3 text-xs text-zinc-400">
                          <div>
                            <div className="text-zinc-500 font-medium">Davomiyligi</div>
                            <div className="font-semibold text-white mt-1">{course.duration}</div>
                          </div>
                          <div>
                            <div className="text-zinc-500 font-medium">Daraja</div>
                            <div className="font-semibold text-teal-400 mt-1">{course.difficulty}</div>
                          </div>
                        </div>
                      </div>

                      {/* Action Footer */}
                      <div className="mt-6 flex items-center justify-between">
                        <div className="text-lg font-extrabold text-white">{formatPrice(course.price)}</div>
                        <span className="text-xs font-semibold text-teal-400 group-hover:underline">Batafsil →</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl bg-zinc-900/20">
                <h3 className="text-lg font-semibold">Ushbu turkumda kurslar topilmadi</h3>
                <p className="text-zinc-500 text-sm mt-1">Mentor sifatida tizimga kirib, birinchi kursni yaratishingiz mumkin.</p>
              </div>
            )}
          </section>
        </>
      ) : (
        /* Course Viewer View */
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Video Player & Detail area */}
          <div className="lg:col-span-2 space-y-6">
            
            <button 
              onClick={() => setActiveView("catalog")}
              className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors mb-2"
            >
              ← Orqaga (Katalogga qaytish)
            </button>

            {activeLesson ? (
              <div className="space-y-4">
                {/* Real HTML5 Video Player or Lock Screen */}
                {(!enrolledCourseIds.includes(viewingCourse!.id) && 
                  currentUser?.role !== "mentor" && 
                  currentUser?.role !== "admin" && 
                  !activeLesson.is_preview) ? (
                  <div className="aspect-video w-full rounded-2xl bg-zinc-900 border border-dashed border-white/10 flex flex-col items-center justify-center p-6 text-center shadow-2xl relative overflow-hidden">
                    {/* Ambient background glow inside the lock screen */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
                    <span className="text-5xl mb-4 z-10 animate-bounce duration-1000">🔒</span>
                    <h3 className="text-xl font-bold text-white z-10">Ushbu dars qulflangan</h3>
                    <p className="text-zinc-400 text-xs mt-2 max-w-sm leading-relaxed z-10">
                      Ushbu darsni ko'rish uchun kursni xarid qilishingiz lozim. Birinchi darslar va kirish qismlari bepul taqdim etiladi.
                    </p>
                    <button 
                      onClick={() => handleBuyClick(viewingCourse!)}
                      className="mt-6 px-6 py-2.5 bg-teal-500 hover:bg-teal-400 text-black font-bold rounded-xl text-xs transition-all shadow-lg active:scale-95 z-10 cursor-pointer"
                    >
                      Kursni sotib olish ({formatPrice(viewingCourse!.price)})
                    </button>
                  </div>
                ) : (
                  <div className="aspect-video w-full rounded-2xl bg-zinc-900 border border-white/10 relative overflow-hidden group shadow-2xl">
                    <video 
                      key={activeLesson.id}
                      src={`http://localhost:8000/media/${activeLesson.video_url}`}
                      controls
                      className="w-full h-full object-contain rounded-2xl bg-black"
                      autoPlay={false}
                    />
                  </div>
                )}

                <div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/5">
                  <span className="px-2 py-0.5 rounded bg-teal-500/10 text-teal-400 border border-teal-500/20 text-xs font-semibold">Amaldagi dars</span>
                  <h2 className="text-2xl font-bold mt-2">{activeLesson.title}</h2>
                  <p className="text-zinc-400 text-sm mt-3 leading-relaxed">{activeLesson.description || "Dars haqida batafsil ma'lumot taqdim etilmagan."}</p>
                </div>
              </div>
            ) : (
              <div className="aspect-video w-full rounded-2xl bg-zinc-900/50 border border-dashed border-white/15 flex flex-col items-center justify-center p-6 text-center">
                <span className="text-4xl mb-4">📭</span>
                <h3 className="text-lg font-semibold">Ushbu kursda hozircha darslar mavjud emas</h3>
                <p className="text-zinc-500 text-sm mt-1 max-w-xs">Mentor tez orada darslarni joylashtiradi.</p>
              </div>
            )}
          </div>

          {/* Course Playlist Sidebar */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-zinc-900 border border-white/10 shadow-xl space-y-4">
              <div>
                <span className="text-xs text-zinc-500 uppercase tracking-widest font-mono">DARS REJASI VA BO'LIMLAR</span>
                <h3 className="text-lg font-bold text-white mt-1 leading-snug">{viewingCourse?.title}</h3>
              </div>
              
              {/* Sections Accordion */}
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {viewingCourse?.sections && viewingCourse.sections.length > 0 ? (
                  viewingCourse.sections.map((section) => (
                    <div key={section.id} className="border-b border-white/5 pb-3">
                      <h4 className="font-semibold text-sm text-zinc-300 flex items-center justify-between">
                        <span>{section.title}</span>
                        <span className="text-xs font-normal text-zinc-500">{section.lessons.length} ta dars</span>
                      </h4>
                      <div className="mt-2 space-y-1">
                        {section.lessons.map((lesson) => {
                          const isEnrolled = enrolledCourseIds.includes(viewingCourse!.id) || 
                                             currentUser?.role === "mentor" || 
                                             currentUser?.role === "admin";
                          const isLocked = !isEnrolled && !lesson.is_preview;

                          return (
                            <button
                              key={lesson.id}
                              onClick={() => {
                                if (!isLocked) {
                                  setActiveLesson(lesson);
                                } else {
                                  handleBuyClick(viewingCourse!);
                                }
                              }}
                              className={`w-full text-left p-2.5 rounded-lg text-xs flex items-center justify-between border transition-all ${
                                isLocked
                                  ? "bg-zinc-950/20 border-white/5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/40"
                                  : activeLesson?.id === lesson.id 
                                    ? "bg-teal-500/10 border-teal-500/30 text-teal-300 font-semibold"
                                    : "bg-zinc-950/40 border-transparent text-zinc-400 hover:text-white hover:bg-zinc-950"
                              }`}
                            >
                              <span className="flex items-center gap-1.5 truncate max-w-[170px]">
                                {isLocked ? (
                                  <span className="text-[10px]" title="Sotib olish lozim">🔒</span>
                                ) : (
                                  <span className="text-[10px] text-teal-500">▶</span>
                                )}
                                {lesson.title}
                              </span>
                              <span className="text-[10px] text-zinc-500 bg-white/5 px-2 py-0.5 rounded shrink-0">
                                {isLocked ? "Qulf" : lesson.duration}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500">Bo'limlar mavjud emas.</p>
                )}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Course Detail Modal */}
      {detailCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-zinc-900 border border-white/15 rounded-3xl p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setDetailCourse(null)}
              className="absolute top-6 right-6 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="space-y-6">
              {/* Header */}
              <div>
                <span className="px-2 py-0.5 rounded bg-teal-500/20 text-teal-400 border border-teal-500/25 text-xs font-semibold uppercase">{detailCourse.category}</span>
                <h3 className="text-2xl font-bold text-white mt-3">{detailCourse.title}</h3>
                <p className="text-sm text-zinc-400 mt-2">{detailCourse.description}</p>
              </div>

              {/* Course Meta Info */}
              <div className="grid grid-cols-3 gap-4 bg-zinc-950/50 border border-white/5 rounded-2xl p-4 text-xs">
                <div>
                  <span className="text-zinc-500">Mentor:</span>
                  <p className="font-semibold text-white mt-1 text-sm">{detailCourse.mentor_name}</p>
                </div>
                <div>
                  <span className="text-zinc-500">Davomiyligi:</span>
                  <p className="font-semibold text-white mt-1 text-sm">{detailCourse.duration}</p>
                </div>
                <div>
                  <span className="text-zinc-500">Darajasi:</span>
                  <p className="font-semibold text-teal-400 mt-1 text-sm">{detailCourse.difficulty}</p>
                </div>
              </div>

              {/* Syllabus / Sections Accordion */}
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-zinc-300">Kurs Dasturi (Syllabus)</h4>
                
                {detailLoading ? (
                  <p className="text-xs text-zinc-500">Darslar ro'yxati yuklanmoqda...</p>
                ) : detailCourse.sections && detailCourse.sections.length > 0 ? (
                  <div className="space-y-3">
                    {detailCourse.sections.map((section) => (
                      <div key={section.id} className="bg-zinc-950 p-4 rounded-xl border border-white/5">
                        <div className="flex justify-between items-center mb-2">
                          <h5 className="font-semibold text-xs text-teal-400">{section.title}</h5>
                          {currentUser?.role === "mentor" && (
                            <button
                              onClick={() => setSelectedSectionId(section.id)}
                              className="text-[10px] text-zinc-400 hover:text-white border border-white/10 px-2 py-0.5 rounded"
                            >
                              + Dars qo'shish
                            </button>
                          )}
                        </div>
                        <div className="space-y-2 pl-2">
                          {section.lessons.map((lesson) => (
                            <div key={lesson.id} className="flex justify-between items-center text-xs text-zinc-400 border-b border-white/5 pb-1">
                              <span>• {lesson.title}</span>
                              <div className="flex gap-2">
                                {lesson.is_preview && <span className="text-[9px] bg-green-500/10 text-green-400 border border-green-500/20 px-1 rounded">Tekin</span>}
                                <span className="text-[10px] text-zinc-500">{lesson.duration}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500">Bo'limlar mavjud emas.</p>
                )}
              </div>

              {/* Mentor-only Content Builder (Add Section & Lessons) */}
              {currentUser?.role === "mentor" && (
                <div className="bg-zinc-950 p-6 rounded-2xl border border-dashed border-teal-500/25 space-y-4">
                  <h4 className="font-bold text-xs text-teal-400 uppercase tracking-widest">Mentor Paneli (Kursni Boyitish)</h4>
                  
                  {/* Create Section Form */}
                  <form onSubmit={handleAddSection} className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Yangi bo'lim nomi (Masalan: 2-Bo'lim: Advanced logikalar)" 
                      value={newSectionTitle}
                      onChange={(e) => setNewSectionTitle(e.target.value)}
                      required
                      className="flex-1 h-9 px-3 bg-zinc-900 border border-white/10 rounded-lg text-xs"
                    />
                    <button type="submit" className="h-9 px-4 bg-teal-500 text-black font-semibold text-xs rounded-lg hover:bg-teal-400 transition-colors">
                      Bo'lim qo'shish
                    </button>
                  </form>

                  {/* Create Lesson Form */}
                  {selectedSectionId && (
                    <form onSubmit={handleAddLesson} className="space-y-3 bg-zinc-900/60 p-4 rounded-xl border border-white/5 animate-in slide-in-from-top-2 duration-200">
                      <div className="text-xs font-bold text-white mb-2">Belgilangan Bo'lim ID: {selectedSectionId} ga Dars Qo'shish</div>
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          type="text" 
                          placeholder="Dars nomi" 
                          value={newLessonTitle}
                          onChange={(e) => setNewLessonTitle(e.target.value)}
                          required
                          className="h-9 px-3 bg-zinc-950 border border-white/10 rounded-lg text-xs"
                        />
                        <input 
                          type="text" 
                          placeholder="Video URL (Masalan: lessons/1.mp4)" 
                          value={newLessonVideo}
                          onChange={(e) => setNewLessonVideo(e.target.value)}
                          className="h-9 px-3 bg-zinc-950 border border-white/10 rounded-lg text-xs"
                        />
                        <input 
                          type="text" 
                          placeholder="Dars davomiyligi (Masalan: 12:45)" 
                          value={newLessonDuration}
                          onChange={(e) => setNewLessonDuration(e.target.value)}
                          className="h-9 px-3 bg-zinc-950 border border-white/10 rounded-lg text-xs"
                        />
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            id="preview_ch"
                            checked={newLessonPreview}
                            onChange={(e) => setNewLessonPreview(e.target.checked)}
                            className="w-4 h-4 text-teal-500 bg-zinc-950 rounded border-white/10"
                          />
                          <label htmlFor="preview_ch" className="text-xs text-zinc-400 cursor-pointer">Preview (Ochiq dars)</label>
                        </div>
                      </div>
                      <textarea 
                        placeholder="Dars tavsifi (ixtiyoriy)" 
                        value={newLessonDesc}
                        onChange={(e) => setNewLessonDesc(e.target.value)}
                        className="w-full p-3 bg-zinc-950 border border-white/10 rounded-lg text-xs h-16 resize-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setSelectedSectionId(null)} className="h-9 px-3 bg-white/5 rounded-lg text-xs font-semibold">
                          Bekor qilish
                        </button>
                        <button type="submit" className="h-9 px-4 bg-white text-black rounded-lg text-xs font-semibold hover:bg-zinc-200">
                          Darsni saqlash
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 border-t border-white/5 flex gap-3">
                {enrolledCourseIds.includes(detailCourse.id) || currentUser?.role === "mentor" || currentUser?.role === "admin" ? (
                  <button 
                    onClick={() => startWatching(detailCourse)}
                    className="flex-1 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-black font-bold text-sm active:scale-95 transition-all text-center"
                  >
                    Kursni boshlash (Sotib olingan)
                  </button>
                ) : (
                  <>
                    <button 
                      onClick={() => handleBuyClick(detailCourse)}
                      className="flex-1 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-black font-bold text-sm active:scale-95 transition-all text-center"
                    >
                      Kursni sotib olish ({formatPrice(detailCourse.price)})
                    </button>
                    <button 
                      onClick={() => startWatching(detailCourse)}
                      className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-bold text-sm transition-all"
                    >
                      Kursga a'zo bo'lish (Sinash)
                    </button>
                  </>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Mentor: Create Course Modal */}
      {isCreateCourseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-zinc-900 border border-white/15 rounded-2xl p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsCreateCourseOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-xl font-bold mb-1">Yangi Kurs Yaratish</h3>
            <p className="text-xs text-zinc-500 mb-6">Yaratgan kursingiz ta'lim katalogida e'lon qilinadi.</p>

            {createCourseError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                {createCourseError}
              </div>
            )}

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Kurs sarlavhasi</label>
                <input 
                  type="text" 
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  required
                  placeholder="Masalan: Advanced Python Dasturlash"
                  className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Kurs tavsifi</label>
                <textarea 
                  value={newCourseDesc}
                  onChange={(e) => setNewCourseDesc(e.target.value)}
                  required
                  placeholder="Kurs haqida qisqacha ma'lumot..."
                  className="w-full p-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500 h-20 resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Narxi (UZS)</label>
                  <input 
                    type="number" 
                    value={newCoursePrice}
                    onChange={(e) => setNewCoursePrice(e.target.value)}
                    required
                    className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Toifa</label>
                  <select 
                    value={newCourseCategory}
                    onChange={(e) => setNewCourseCategory(e.target.value)}
                    className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500 text-zinc-300"
                  >
                    <option value="Dasturlash">Dasturlash</option>
                    <option value="Dizayn">Dizayn</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Biznes">Biznes</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Davomiyligi</label>
                  <input 
                    type="text" 
                    value={newCourseDuration}
                    onChange={(e) => setNewCourseDuration(e.target.value)}
                    required
                    placeholder="Masalan: 3 oy"
                    className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Darajasi</label>
                  <select 
                    value={newCourseDifficulty}
                    onChange={(e) => setNewCourseDifficulty(e.target.value)}
                    className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500 text-zinc-300"
                  >
                    <option value="Boshlang'ich">Boshlang'ich</option>
                    <option value="O'rta">O'rta</option>
                    <option value="Murakkab">Murakkab</option>
                  </select>
                </div>
              </div>
              <button 
                type="submit" 
                className="w-full py-2.5 bg-teal-500 text-black font-bold rounded-lg text-sm hover:bg-teal-400 active:scale-95 transition-all mt-2"
              >
                Kursni Yaratish
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Real Login Modal */}
      {isLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-zinc-900 border border-white/15 rounded-2xl p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsLoginOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-xl font-bold mb-1">Kirish</h3>
            <p className="text-xs text-zinc-500 mb-6">Akkauntingiz orqali platformaga kiring.</p>

            {loginError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Email manzil</label>
                <input 
                  type="email" 
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  placeholder="name@example.com"
                  className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Parol</label>
                <input 
                  type="password" 
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
              <button 
                type="submit" 
                className="w-full py-2.5 bg-teal-500 text-black font-bold rounded-lg text-sm hover:bg-teal-400 active:scale-95 transition-all mt-2"
              >
                Tizimga kirish
              </button>
            </form>
            <div className="mt-4 text-center text-xs text-zinc-500">
              Akkauntingiz yo'qmi?{" "}
              <button 
                onClick={() => { setIsLoginOpen(false); setIsRegisterOpen(true); }}
                className="text-teal-400 hover:underline"
              >
                Ro'yxatdan o'tish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Real Register Modal */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-zinc-900 border border-white/15 rounded-2xl p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsRegisterOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-xl font-bold mb-1">Ro'yxatdan o'tish</h3>
            <p className="text-xs text-zinc-500 mb-6">Yangi akkaunt yarating.</p>

            {registerError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                {registerError}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Ism familyangiz</label>
                <input 
                  type="text" 
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  required
                  placeholder="Anvar Soliyev"
                  className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Email manzil</label>
                <input 
                  type="email" 
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  required
                  placeholder="name@example.com"
                  className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Parol</label>
                <input 
                  type="password" 
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Platformadagi rolingiz</label>
                <select 
                  value={registerRole}
                  onChange={(e) => setRegisterRole(e.target.value)}
                  className="w-full h-10 px-3 bg-zinc-950 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-teal-500 text-zinc-300"
                >
                  <option value="student">O'quvchi (Student)</option>
                  <option value="mentor">O'qituvchi (Mentor)</option>
                </select>
              </div>
              <button 
                type="submit" 
                className="w-full py-2.5 bg-white text-black font-bold rounded-lg text-sm hover:bg-zinc-200 active:scale-95 transition-all mt-2"
              >
                Yaratish va Kirish
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-zinc-900 border border-white/15 rounded-2xl p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setCheckoutCourse(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {purchaseStep === "details" ? (
              <>
                <div className="inline-flex px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px] font-bold border border-amber-500/20 mb-3">
                  PAYMENT SERVICE GATEWAY
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Kurs xaridini tasdiqlash</h3>
                <p className="text-xs text-zinc-500 mb-6">Tranzaksiyani xavfsiz amalga oshirish uchun to'lov tizimini tanlang.</p>
                
                <div className="bg-zinc-950 border border-white/5 rounded-xl p-4 mb-6">
                  <div className="text-xs text-zinc-500">Kurs nomi</div>
                  <h4 className="font-bold text-sm text-white mt-0.5">{checkoutCourse.title}</h4>
                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5">
                    <span className="text-xs text-zinc-400">Jami to'lov:</span>
                    <span className="font-extrabold text-teal-400 text-base">{formatPrice(checkoutCourse.price)}</span>
                  </div>
                </div>

                <div className="space-y-3 mb-8">
                  <div className="text-xs font-semibold text-zinc-400">To'lov uslubi:</div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setPaymentMethod("payme")}
                      className={`h-16 rounded-xl border flex flex-col items-center justify-center transition-all ${
                        paymentMethod === "payme"
                          ? "border-teal-500 bg-teal-500/5 text-teal-400 font-bold"
                          : "border-white/10 bg-zinc-950 hover:border-white/20 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span className="text-sm">Payme</span>
                      <span className="text-[10px] font-normal text-zinc-500 mt-1">Ucard / Humo</span>
                    </button>
                    <button
                      onClick={() => setPaymentMethod("click")}
                      className={`h-16 rounded-xl border flex flex-col items-center justify-center transition-all ${
                        paymentMethod === "click"
                          ? "border-sky-500 bg-sky-500/5 text-sky-400 font-bold"
                          : "border-white/10 bg-zinc-950 hover:border-white/20 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span className="text-sm">Click</span>
                      <span className="text-[10px] font-normal text-zinc-500 mt-1">Click Assistant</span>
                    </button>
                  </div>
                </div>

                {checkoutError && (
                  <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                    {checkoutError}
                  </div>
                )}

                <button
                  disabled={!paymentMethod || isCheckoutLoading}
                  onClick={handleCheckout}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2 ${
                    paymentMethod && !isCheckoutLoading
                      ? "bg-teal-500 text-black hover:bg-teal-400 active:scale-95"
                      : "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5"
                  }`}
                >
                  {isCheckoutLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-zinc-500 border-t-zinc-200 rounded-full animate-spin"></div>
                      Yo'naltirilmoqda...
                    </>
                  ) : (
                    "To'lovni amalga oshirish"
                  )}
                </button>
              </>
            ) : (
              <div className="text-center py-6">
                <div className="w-14 h-14 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                  ✓
                </div>
                <div className="inline-flex px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20 mb-3">
                  TRANZAKSIYA MUVAFFAQIYATLI
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Tabriklaymiz!</h3>
                <p className="text-sm text-zinc-400 max-w-xs mx-auto mb-6">
                  Siz <strong>{checkoutCourse.title}</strong> kursiga muvaffaqiyatli a'zo bo'ldingiz!
                </p>
                <div className="bg-zinc-950 border border-white/5 rounded-xl p-4 mb-6 text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Tranzaksiya ID:</span>
                    <span className="font-mono text-zinc-300">TX-8924081-30</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Sana:</span>
                    <span className="text-zinc-300">{new Date().toLocaleDateString("uz-UZ")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Status:</span>
                    <span className="text-emerald-400 font-semibold">Tizimlashtirildi (Enrollment OK)</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setCheckoutCourse(null);
                    startWatching(checkoutCourse);
                  }}
                  className="w-full py-3 rounded-xl bg-white text-black hover:bg-zinc-200 font-bold text-sm active:scale-95 transition-all"
                >
                  O'quv paneliga o'tish
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 bg-zinc-950 py-12 mt-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-zinc-500 text-sm">
            © {new Date().getFullYear()} Teach.uz LMS Ta'lim Platformasi. Barcha huquqlar himoyalangan.
          </div>
          <div className="flex gap-6 text-sm text-zinc-500">
            <a href="#" className="hover:text-white transition-colors">Maxfiylik siyosati</a>
            <a href="#" className="hover:text-white transition-colors">Foydalanish shartlari</a>
            <a href="#" className="hover:text-white transition-colors">Qo'llab-quvvatlash</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
