<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Section;
use App\Models\Lesson;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CourseController extends Controller
{
    /**
     * Display a listing of courses.
     */
    public function index(Request $request)
    {
        $query = Course::query();

        // Kategoriya bo'yicha filtrlash
        if ($request->has('category') && $request->category !== 'Barchasi') {
            $query->where('category', $request->category);
        }

        // Qidiruv
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%$search%")
                  ->orWhere('description', 'like', "%$search%")
                  ->orWhere('mentor_name', 'like', "%$search%");
            });
        }

        $courses = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'status' => 'success',
            'courses' => $courses
        ]);
    }

    /**
     * Store a newly created course (Mentors only).
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'required|integer|min:0',
            'category' => 'required|string',
            'difficulty' => 'sometimes|string|in:Boshlang\'ich,O\'rta,Murakkab',
            'duration' => 'required|string',
            'badge' => 'nullable|string',
            'image_path' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'errors' => $validator->errors()
            ], 422);
        }

        $course = Course::create([
            'title' => $request->title,
            'description' => $request->description,
            'price' => $request->price,
            'category' => $request->category,
            'difficulty' => $request->difficulty ?? 'Boshlang\'ich',
            'duration' => $request->duration,
            'mentor_id' => $request->auth_user_id,
            'mentor_name' => $request->auth_user_name ?? 'Mentor',
            'badge' => $request->badge,
            'image_path' => $request->image_path,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Kurs muvaffaqiyatli yaratildi',
            'course' => $course
        ], 201);
    }

    /**
     * Display the specified course with sections and lessons.
     */
    public function show($id)
    {
        $course = Course::with(['sections.lessons'])->find($id);

        if (!$course) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kurs topilmadi'
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'course' => $course
        ]);
    }

    /**
     * Store a new section inside a course (Mentors only).
     */
    public function storeSection(Request $request, $courseId)
    {
        $course = Course::find($courseId);
        if (!$course) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kurs topilmadi'
            ], 404);
        }

        // Faqat kurs yaratgan mentor bo'lim qo'sha oladi
        if ((int)$course->mentor_id !== (int)$request->auth_user_id && $request->auth_user_role !== 'admin') {
            return response()->json([
                'status' => 'error',
                'message' => 'Ushbu kursga bo\'lim qo\'shish huquqingiz yo\'q'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'order' => 'sometimes|integer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'errors' => $validator->errors()
            ], 422);
        }

        $section = Section::create([
            'course_id' => $courseId,
            'title' => $request->title,
            'order' => $request->order ?? 0
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Bo\'lim yaratildi',
            'section' => $section
        ], 201);
    }

    /**
     * Store a new lesson inside a section (Mentors only).
     */
    public function storeLesson(Request $request, $sectionId)
    {
        $section = Section::with('course')->find($sectionId);
        if (!$section) {
            return response()->json([
                'status' => 'error',
                'message' => 'Bo\'lim topilmadi'
            ], 404);
        }

        // Faqat kurs yaratgan mentor dars qo'sha oladi
        if ((int)$section->course->mentor_id !== (int)$request->auth_user_id && $request->auth_user_role !== 'admin') {
            return response()->json([
                'status' => 'error',
                'message' => 'Ushbu bo\'limga dars qo\'shish huquqingiz yo\'q'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'video_url' => 'nullable|string',
            'duration' => 'nullable|string',
            'order' => 'sometimes|integer',
            'is_preview' => 'sometimes|boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'errors' => $validator->errors()
            ], 422);
        }

        $lesson = Lesson::create([
            'section_id' => $sectionId,
            'title' => $request->title,
            'description' => $request->description,
            'video_url' => $request->video_url,
            'duration' => $request->duration,
            'order' => $request->order ?? 0,
            'is_preview' => $request->is_preview ?? false
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Dars yaratildi',
            'lesson' => $lesson
        ], 201);
    }

    /**
     * Enroll a user to a course (Internal or Secured).
     */
    public function enroll(Request $request, $courseId)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|integer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'errors' => $validator->errors()
            ], 422);
        }

        $course = Course::find($courseId);
        if (!$course) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kurs topilmadi'
            ], 404);
        }

        $enrollment = \App\Models\Enrollment::firstOrCreate([
            'user_id' => $request->user_id,
            'course_id' => $courseId
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Kursga muvaffaqiyatli a\'zo qilindi',
            'enrollment' => $enrollment
        ]);
    }

    /**
     * Get enrollments for the authenticated user.
     */
    public function myEnrollments(Request $request)
    {
        $userId = $request->auth_user_id;

        if (!$userId) {
            return response()->json([
                'status' => 'error',
                'message' => 'Foydalanuvchi aniqlanmadi'
            ], 401);
        }

        $enrollments = \App\Models\Enrollment::where('user_id', $userId)->pluck('course_id');

        return response()->json([
            'status' => 'success',
            'enrolled_course_ids' => $enrollments
        ]);
    }
}
