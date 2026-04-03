import { useNavigate } from 'react-router';
import { useUser, getTodayWorkout } from '../context/UserContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Dumbbell, TrendingUp, Calendar, Flame, Target } from 'lucide-react';

export function Dashboard() {
  const navigate = useNavigate();
  const { userData, calculateStreak } = useUser();

  const today = new Date().toISOString().split('T')[0];
  const todayWorkout = userData.workoutHistory.find((w) => w.date === today);
  const isWorkoutComplete = todayWorkout?.completed || false;

  const currentStreak = calculateStreak();
  
  // Calculate weekly progress
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const weekStart = startOfWeek.toISOString().split('T')[0];
  
  const workoutsThisWeek = userData.workoutHistory.filter((w) => {
    return w.completed && w.date >= weekStart && w.date <= today;
  }).length;

  const weeklyProgress = (workoutsThisWeek / userData.weeklyGoal) * 100;

  const motivationalMessages = [
    "You're doing amazing! Keep it up! 🌟",
    "Every workout counts. You've got this! 💪",
    "Progress, not perfection. Stay consistent! ⭐",
    "Your future self will thank you! 🎯",
    "Stronger every day! Keep pushing! 🔥",
    "Consistency is key. You're crushing it! 🚀",
  ];

  const motivationMessage = motivationalMessages[new Date().getDay() % motivationalMessages.length];

  const todaysExercises = getTodayWorkout(
    userData.fitnessLevel || 'beginner',
    userData.goal || 'general-fitness'
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl mb-2">Welcome Back!</h1>
          <p className="text-gray-600 text-lg">{motivationMessage}</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 bg-gradient-to-br from-orange-400 to-red-500 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90 mb-1">Current Streak</p>
                <p className="text-4xl">{currentStreak}</p>
                <p className="text-sm opacity-90 mt-1">days</p>
              </div>
              <Flame className="w-12 h-12 opacity-80" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-blue-400 to-indigo-500 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90 mb-1">This Week</p>
                <p className="text-4xl">{workoutsThisWeek}/{userData.weeklyGoal}</p>
                <p className="text-sm opacity-90 mt-1">workouts</p>
              </div>
              <Calendar className="w-12 h-12 opacity-80" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-400 to-emerald-500 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90 mb-1">Goal</p>
                <p className="text-2xl capitalize">{userData.goal?.replace('-', ' ')}</p>
                <p className="text-sm opacity-90 mt-1">{userData.fitnessLevel}</p>
              </div>
              <Target className="w-12 h-12 opacity-80" />
            </div>
          </Card>
        </div>

        {/* Weekly Progress */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl mb-1">Weekly Progress</h2>
              <p className="text-gray-600">
                {workoutsThisWeek} of {userData.weeklyGoal} workouts completed
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-blue-600" />
          </div>
          <Progress value={Math.min(weeklyProgress, 100)} className="h-4" />
          <p className="text-sm text-gray-600 mt-2">{Math.round(weeklyProgress)}% complete</p>
        </Card>

        {/* Today's Workout */}
        <Card className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl mb-2">Today's Workout</h2>
              <p className="text-gray-600 text-lg">
                {isWorkoutComplete ? 'Completed! Great job! 🎉' : `${todaysExercises.length} exercises`}
              </p>
            </div>
            <Dumbbell className="w-12 h-12 text-blue-600" />
          </div>

          {isWorkoutComplete ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">✓</div>
              <p className="text-xl text-gray-600 mb-4">You've completed today's workout!</p>
              <Button size="lg" variant="outline" onClick={() => navigate('/workout')}>
                View Workout Details
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-3 mb-6">
                {todaysExercises.slice(0, 3).map((exercise, index) => (
                  <div key={exercise.id} className="flex items-center p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center mr-4">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-lg">{exercise.name}</p>
                      <p className="text-sm text-gray-600">
                        {exercise.sets && exercise.reps
                          ? `${exercise.sets} sets × ${exercise.reps} reps`
                          : `${exercise.duration}s`}
                      </p>
                    </div>
                  </div>
                ))}
                {todaysExercises.length > 3 && (
                  <p className="text-center text-gray-600">
                    +{todaysExercises.length - 3} more exercises
                  </p>
                )}
              </div>

              <Button
                size="lg"
                className="w-full text-xl py-8"
                onClick={() => navigate('/workout')}
              >
                Start Workout
              </Button>
            </>
          )}
        </Card>

        {/* Navigation Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            size="lg"
            variant="outline"
            className="py-6 text-lg"
            onClick={() => navigate('/progress')}
          >
            <TrendingUp className="mr-2 h-5 w-5" />
            View Progress
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="py-6 text-lg"
            onClick={() => navigate('/workout')}
          >
            <Dumbbell className="mr-2 h-5 w-5" />
            Workout Plan
          </Button>
        </div>
      </div>
    </div>
  );
}
