<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Section;
use App\Models\Lesson;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Kurslarni tozalaymiz
        Course::truncate();
        Section::truncate();
        Lesson::truncate();

        // 1-Kurs: Full-Stack Web Dasturlash
        $course1 = Course::create([
            'title' => 'Full-Stack Web Dasturlash (Next.js & Laravel)',
            'description' => 'Laravel backend va Next.js frontend texnologiyalarini noldan mukammal darajagacha o\'rganing.',
            'price' => 1200000,
            'category' => 'Dasturlash',
            'difficulty' => 'O\'rta',
            'duration' => '6 oy',
            'mentor_id' => 6,
            'mentor_name' => 'Anvar Soliyev',
            'badge' => 'Ommabop'
        ]);

        $sec1_1 = Section::create([
            'course_id' => $course1->id,
            'title' => '1-Bo\'lim: HTML & CSS asoslari',
            'order' => 1
        ]);

        Lesson::create([
            'section_id' => $sec1_1->id,
            'title' => '1-Dars: HTML nima va u qanday ishlaydi?',
            'description' => 'HTML ning mohiyati, teglari va sahifa strukturasi.',
            'video_url' => 'courses/1/lessons/1.mp4',
            'duration' => '12:30',
            'order' => 1,
            'is_preview' => true
        ]);

        Lesson::create([
            'section_id' => $sec1_1->id,
            'title' => '2-Dars: CSS Styling va Selektorlar',
            'description' => 'Veb sahifalarga rang berish, shriftlarni o\'zgartirish va vizual ko\'rinish berish.',
            'video_url' => 'courses/1/lessons/2.mp4',
            'duration' => '18:15',
            'order' => 2,
            'is_preview' => false
        ]);

        $sec1_2 = Section::create([
            'course_id' => $course1->id,
            'title' => '2-Bo\'lim: Laravel Backend Framework',
            'order' => 2
        ]);

        Lesson::create([
            'section_id' => $sec1_2->id,
            'title' => '3-Dars: Laravel routing va Controllerlar',
            'description' => 'Laravel o\'rnatish va birinchi marshrutlarni sozlash.',
            'video_url' => 'courses/1/lessons/3.mp4',
            'duration' => '15:40',
            'order' => 1,
            'is_preview' => false
        ]);

        // 2-Kurs: UX/UI Dizayn
        $course2 = Course::create([
            'title' => 'UX/UI Dizayn Asoslari va Figma',
            'description' => 'Figma yordamida veb-saytlar va mobil ilovalarning ajoyib foydalanuvchi interfeyslarini yarating.',
            'price' => 950000,
            'category' => 'Dizayn',
            'difficulty' => 'Boshlang\'ich',
            'duration' => '3 oy',
            'mentor_id' => 7,
            'mentor_name' => 'Madina Karimova',
            'badge' => 'Yangi'
        ]);

        $sec2_1 = Section::create([
            'course_id' => $course2->id,
            'title' => '1-Bo\'lim: Figmada ishlash asoslari',
            'order' => 1
        ]);

        Lesson::create([
            'section_id' => $sec2_1->id,
            'title' => '1-Dars: Figma interfeysi bilan tanishuv',
            'description' => 'Figma asboblar paneli va asboblar bilan dastlabki amaliy ishlar.',
            'video_url' => 'courses/UIUX/1.mp4',
            'duration' => '08:20',
            'order' => 1,
            'is_preview' => true
        ]);

        Lesson::create([
            'section_id' => $sec2_1->id,
            'title' => '2-Dars: Autolayout va Componentlar',
            'description' => 'Moslashuvchan tugmalar va elementlar yaratish texnikasi.',
            'video_url' => 'courses/UIUX/2.mp4',
            'duration' => '22:10',
            'order' => 2,
            'is_preview' => false
        ]);

        // 3-Kurs: Python Dasturlash va Botlar
        $course3 = Course::create([
            'title' => 'Python Dasturlash va Telegram Botlar',
            'description' => 'Python tilining asoslarini o\'rganing hamda mukammal darajadagi Telegram botlar yarating.',
            'price' => 850000,
            'category' => 'Dasturlash',
            'difficulty' => 'Boshlang\'ich',
            'duration' => '4 oy',
            'mentor_id' => 6,
            'mentor_name' => 'Anvar Soliyev',
            'badge' => 'Tavsiya etiladi'
        ]);

        $sec3_1 = Section::create([
            'course_id' => $course3->id,
            'title' => '1-Bo\'lim: Python Asoslari',
            'order' => 1
        ]);

        Lesson::create([
            'section_id' => $sec3_1->id,
            'title' => '1-Dars: O\'zgaruvchilar va Ma\'lumot turlari',
            'description' => 'Pythonda o\'zgaruvchilar yaratish va tushunish.',
            'video_url' => 'courses/Python/1.mp4',
            'duration' => '11:05',
            'order' => 1,
            'is_preview' => true
        ]);

        Lesson::create([
            'section_id' => $sec3_1->id,
            'title' => '2-Dars: Aiogram bilan birinchi Telegram Bot',
            'description' => 'Telegram Bot API va tugmalar bilan ishlash asoslari.',
            'video_url' => 'courses/Python/2.mp4',
            'duration' => '25:50',
            'order' => 2,
            'is_preview' => false
        ]);

        Lesson::create([
            'section_id' => $sec3_1->id,
            'title' => '3-Dars: Shartli operatorlar (if-elif-else)',
            'description' => 'Pythonda shartlarni tekshirish va logikani boshqarish.',
            'video_url' => 'courses/Python/3.mp4',
            'duration' => '10:45',
            'order' => 3,
            'is_preview' => false
        ]);

        Lesson::create([
            'section_id' => $sec3_1->id,
            'title' => '4-Dars: Looplar va Sikllar (for & while)',
            'description' => 'Takrorlanuvchi amallar bilan ishlash va sikllarni boshqarish.',
            'video_url' => 'courses/Python/4.mp4',
            'duration' => '14:20',
            'order' => 4,
            'is_preview' => false
        ]);

        Lesson::create([
            'section_id' => $sec3_1->id,
            'title' => '5-Dars: Ro\'yxatlar va Lug\'atlar (Lists & Dicts)',
            'description' => 'Kolleksiyalar, massivlar va lug\'atlar bilan ishlash.',
            'video_url' => 'courses/Python/5.mp4',
            'duration' => '18:35',
            'order' => 5,
            'is_preview' => false
        ]);

        // 4-Kurs: SMM va Raqamli Marketing
        $course4 = Course::create([
            'title' => 'SMM va Raqamli Marketing',
            'description' => 'Ijtimoiy tarmoqlar orqali biznesingizni rivojlantiring va maqsadli auditoriyani jalb qiling.',
            'price' => 750000,
            'category' => 'Marketing',
            'difficulty' => 'Boshlang\'ich',
            'duration' => '2 oy',
            'mentor_id' => 8,
            'mentor_name' => 'Shahzod Alimov',
            'badge' => 'Trendda'
        ]);

        $sec4_1 = Section::create([
            'course_id' => $course4->id,
            'title' => '1-Bo\'lim: SMM Strategiyasi',
            'order' => 1
        ]);

        Lesson::create([
            'section_id' => $sec4_1->id,
            'title' => '1-Dars: SMM nima va strategiya tuzish',
            'description' => 'Targeting asoslari va to\'g\'ri kontent reja tayyorlash.',
            'video_url' => 'courses/4/lessons/1.mp4',
            'duration' => '14:10',
            'order' => 1,
            'is_preview' => true
        ]);

        Lesson::create([
            'section_id' => $sec4_1->id,
            'title' => '2-Dars: Facebook va Instagram reklama kabineti',
            'description' => 'Target reklama sozlamalarini to\'g\'ri yo\'lga qo\'yish.',
            'video_url' => 'courses/4/lessons/2.mp4',
            'duration' => '21:30',
            'order' => 2,
            'is_preview' => false
        ]);

        // 5-Kurs: Kiberxavfsizlik Asoslari
        $course5 = Course::create([
            'title' => 'Kiberxavfsizlik Asoslari',
            'description' => 'Axborot xavfsizligi, tarmoq himoyasi va xakerlik hujumlariga qarshi kurashish texnikasi.',
            'price' => 1500000,
            'category' => 'Dasturlash',
            'difficulty' => 'Murakkab',
            'duration' => '5 oy',
            'mentor_id' => 9,
            'mentor_name' => 'Dilshod Fozilov',
            'badge' => 'Professional'
        ]);

        $sec5_1 = Section::create([
            'course_id' => $course5->id,
            'title' => '1-Bo\'lim: Tarmoq xavfsizligi',
            'order' => 1
        ]);

        Lesson::create([
            'section_id' => $sec5_1->id,
            'title' => '1-Dars: Kiber tahdidlar turlari',
            'description' => 'Xakerlik hujumlari va axborot xavfsizligining umumiy asoslari.',
            'video_url' => 'courses/5/lessons/1.mp4',
            'duration' => '16:45',
            'order' => 1,
            'is_preview' => true
        ]);

        Lesson::create([
            'section_id' => $sec5_1->id,
            'title' => '2-Dars: Pen-testing va tizim zaifliklari',
            'description' => 'Tizimdagi zaif nuqtalarni test qilish va ularni bartaraf etish.',
            'video_url' => 'courses/5/lessons/2.mp4',
            'duration' => '32:15',
            'order' => 2,
            'is_preview' => false
        ]);

        // 6-Kurs: Startap va Biznes Boshqaruvi
        $course6 = Course::create([
            'title' => 'Startap va Biznes Boshqaruvi',
            'description' => 'O\'z biznes g\'oyangizni shakllantirish, uni ishga tushirish va investitsiya jalb qilish.',
            'price' => 1100000,
            'category' => 'Biznes',
            'difficulty' => 'O\'rta',
            'duration' => '3 oy',
            'mentor_id' => 10,
            'mentor_name' => 'Jahongir Po\'latov',
            'badge' => 'Eksklyuziv'
        ]);

        $sec6_1 = Section::create([
            'course_id' => $course6->id,
            'title' => '1-Bo\'lim: Biznes modelini tuzish',
            'order' => 1
        ]);

        Lesson::create([
            'section_id' => $sec6_1->id,
            'title' => '1-Dars: G\'oyadan biznes modelgacha',
            'description' => 'Startap g\'oyasini bozorda sinab ko\'rish va baholash.',
            'video_url' => 'courses/6/lessons/1.mp4',
            'duration' => '18:20',
            'order' => 1,
            'is_preview' => true
        ]);

        Lesson::create([
            'section_id' => $sec6_1->id,
            'title' => '2-Dars: Investorlarni jalb qilish',
            'description' => 'Startap loyihalar uchun investitsiya va grantlar jalb qilish sirlari.',
            'video_url' => 'courses/6/lessons/2.mp4',
            'duration' => '25:00',
            'order' => 2,
            'is_preview' => false
        ]);
    }
}
