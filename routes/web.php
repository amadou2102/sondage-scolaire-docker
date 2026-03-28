<?php

use App\Http\Controllers\SurveyController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SurveySectionController;
use App\Http\Controllers\QuestionController;
use App\Http\Controllers\PublicSurveyController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\ResultController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\UserController;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use App\Models\Survey;
use App\Models\ResponseSession;
use App\Http\Controllers\MailController;

Route::get('/s/{token}', [PublicSurveyController::class, 'show'])->name('survey.public.show');
Route::post('/s/{token}', [PublicSurveyController::class, 'store'])->name('survey.public.store');
// Page d'accueil
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin'       => Route::has('login'),
        'canRegister'    => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion'     => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    $user = Auth::user();
    
    // Stats selon le rôle
    if (in_array($user->role, ['admin', 'super_admin'])) {
        // Voit TOUT l'établissement
        $surveyIds = Survey::where('etablissement_id', $user->etablissement_id)->pluck('id');
        $stats = [
            'totalSurveys'  => Survey::where('etablissement_id', $user->etablissement_id)->count(),
            'activeSurveys' => Survey::where('etablissement_id', $user->etablissement_id)->where('status', 'active')->count(),
            'totalResponses'=> ResponseSession::whereIn('survey_id', $surveyIds)->where('status', 'completed')->count(),
            'totalUsers'    => User::where('etablissement_id', $user->etablissement_id)->count(),
            'recentSurveys' => Survey::where('etablissement_id', $user->etablissement_id)
                ->withCount('responseSessions')->latest()->take(5)->get(),
        ];
    } elseif ($user->role === 'creator') {
        // Voit UNIQUEMENT ses propres sondages
        $surveyIds = Survey::where('created_by', $user->id)->pluck('id');
        $stats = [
            'totalSurveys'  => Survey::where('created_by', $user->id)->count(),
            'activeSurveys' => Survey::where('created_by', $user->id)->where('status', 'active')->count(),
            'totalResponses'=> ResponseSession::whereIn('survey_id', $surveyIds)->where('status', 'completed')->count(),
            'totalUsers'    => null, // pas visible
            'recentSurveys' => Survey::where('created_by', $user->id)
                ->withCount('responseSessions')->latest()->take(5)->get(),
        ];
    } else {
        // Respondent/Reader — stats minimales
        $stats = [
            'totalSurveys'  => Survey::where('etablissement_id', $user->etablissement_id)->where('status', 'active')->count(),
            'activeSurveys' => null,
            'totalResponses'=> ResponseSession::where('user_id', $user->id)->where('status', 'completed')->count(),
            'totalUsers'    => null,
            'recentSurveys' => Survey::where('etablissement_id', $user->etablissement_id)
                ->where('status', 'active')->withCount('responseSessions')->latest()->take(5)->get(),
        ];
    }

    return Inertia::render('Dashboard', ['stats' => $stats]);
})->middleware(['auth', 'verified'])->name('dashboard');

// Dashboard
//Route::get('/dashboard', function () {
  //  return Inertia::render('Dashboard');
//})->middleware(['auth', 'verified'])->name('dashboard');

// Routes publiques — sans connexion


// Routes authentifiées
Route::middleware('auth')->group(function () {

    // Profile
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // IMPORTANT : create ICI avant {survey}
    Route::get('/surveys/create', [SurveyController::class, 'create'])
        ->middleware('role:admin,super_admin,creator')
        ->name('surveys.create');

    // Surveys — visible par tous
    Route::get('/surveys', [SurveyController::class, 'index'])->name('surveys.index');
    Route::get('/surveys/{survey}', [SurveyController::class, 'show'])->name('surveys.show');

    // Résultats
    Route::get('/surveys/{survey}/results', [ResultController::class, 'index'])
    ->name('surveys.results');
    Route::get('/surveys/{survey}/analyses', [SurveyController::class, 'analyses'])
    ->name('surveys.analyses');

    // Export PDF
    //Route::get('/surveys/{survey}/export-pdf', [SurveyController::class, 'exportPDF'])
   // ->name('surveys.export.pdf');

    Route::get('/surveys/{survey}/export/pdf', [ExportController::class, 'pdf'])
    ->name('surveys.export.pdf')
    ->middleware('auth');


    // Surveys — admin, super_admin, creator uniquement
    Route::middleware('role:admin,super_admin,creator')->group(function () {
        Route::post('/surveys', [SurveyController::class, 'store'])->name('surveys.store');
        Route::get('/surveys/{survey}/edit', [SurveyController::class, 'edit'])->name('surveys.edit');
        Route::patch('/surveys/{survey}', [SurveyController::class, 'update'])->name('surveys.update');
        Route::delete('/surveys/{survey}', [SurveyController::class, 'destroy'])->name('surveys.destroy');

        // Sections
        Route::post('/surveys/{survey}/sections', [SurveySectionController::class, 'store'])->name('sections.store');
        Route::patch('/sections/{section}', [SurveySectionController::class, 'update'])->name('sections.update');
        Route::delete('/sections/{section}', [SurveySectionController::class, 'destroy'])->name('sections.destroy');

        // Questions
        Route::post('/sections/{section}/questions', [QuestionController::class, 'store'])->name('questions.store');
        Route::patch('/questions/{question}', [QuestionController::class, 'update'])->name('questions.update');
        Route::delete('/questions/{question}', [QuestionController::class, 'destroy'])->name('questions.destroy');
   });

   

// Gestion utilisateurs — admin seulement
    Route::middleware('role:admin,super_admin')->group(function () {
        Route::get('/users', [UserController::class, 'index'])->name('users.index');
        Route::post('/users', [UserController::class, 'store'])->name('users.store');
        Route::patch('/users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
        Route::patch('/users/{user}/toggle', [UserController::class, 'toggleActive'])->name('users.toggle');
    });
});


Route::post('/surveys/{survey}/send-invitations', [MailController::class, 'send'])
    ->name('surveys.send-invitations');
require __DIR__.'/auth.php';