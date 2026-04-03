import { useNavigate } from 'react-router';
import { useUser } from '../context/UserContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, TrendingUp, Flame, Calendar, CheckCircle2, Target, Zap } from 'lucide-react';

export function ProgressTrackingScreen() {
  const navigate = useNavigate();
  const { userData, calculateStreak } = useUser();

  const currentStreak = calculateStreak();

  // Get last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split('T')[0];
  });

  // Map workout data to chart format
  const chartData = last7Days.map((date) => {
    const workout = userData.workoutHistory.find((w) => w.date === date);
    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
    return {
      day: dayName,
      completed: workout?.completed ? 1 : 0,
      date,
    };
  });

  // Calculate total workouts
  const totalWorkouts = userData.workoutHistory.filter((w) => w.completed).length;

  // Calculate this month's workouts
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  const monthStart = startOfMonth.toISOString().split('T')[0];
  const monthWorkouts = userData.workoutHistory.filter((w) => {
    return w.completed && w.date >= monthStart;
  }).length;

  // Calculate weekly consistency
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const weekStart = startOfWeek.toISOString().split('T')[0];
  const today = new Date().toISOString().split('T')[0];
  const workoutsThisWeek = userData.workoutHistory.filter((w) => {
    return w.completed && w.date >= weekStart && w.date <= today;
  }).length;

  const weeklyConsistency = Math.round((workoutsThisWeek / userData.weeklyGoal) * 100);

  // Adaptive feedback
  const getAdaptiveFeedback = () => {
    if (currentStreak >= 7) {
      return {
        title: 'Outstanding Consistency! 🔥',
        message: 'You\'re on fire! Keep maintaining this incredible streak.',
        type: 'success',
      };
    } else if (currentStreak >= 3) {
      return {
        title: 'Great Progress! 💪',
        message: 'You\'re building a solid habit. Keep it going!',
        type: 'success',
      };
    } else if (weeklyConsistency >= 80) {
      return {
        title: 'On Track! ⭐',
        message: 'You\'re meeting your weekly goals. Stay consistent!',
        type: 'info',
      };
    } else if (weeklyConsistency >= 50) {
      return {
        title: 'Making Progress 🎯',
        message: 'You\'re doing well! Try to hit your weekly goal for better results.',
        type: 'info',
      };
    } else {
      return {
        title: 'Let\'s Get Moving! 🚀',
        message: 'Start small and build consistency. Every workout counts!',
        type: 'warning',
      };
    }
  };

  const feedback = getAdaptiveFeedback();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <Button variant="outline" size="lg" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="mr-2 h-5 w-5" />
            Back
          </Button>
          <h1 className="text-3xl">Progress Tracking</h1>
          <div className="w-24" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 bg-gradient-to-br from-orange-400 to-red-500 text-white">
            <div className="flex items-center justify-between mb-2">
              <Flame className="w-10 h-10 opacity-80" />
              <Badge className="bg-white text-orange-600 text-lg px-3 py-1">Streak</Badge>
            </div>
            <p className="text-5xl mb-1">{currentStreak}</p>
            <p className="text-sm opacity-90">days in a row</p>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-blue-400 to-indigo-500 text-white">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle2 className="w-10 h-10 opacity-80" />
              <Badge className="bg-white text-blue-600 text-lg px-3 py-1">Total</Badge>
            </div>
            <p className="text-5xl mb-1">{totalWorkouts}</p>
            <p className="text-sm opacity-90">workouts completed</p>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-400 to-emerald-500 text-white">
            <div className="flex items-center justify-between mb-2">
              <Calendar className="w-10 h-10 opacity-80" />
              <Badge className="bg-white text-green-600 text-lg px-3 py-1">Month</Badge>
            </div>
            <p className="text-5xl mb-1">{monthWorkouts}</p>
            <p className="text-sm opacity-90">this month</p>
          </Card>
        </div>

        {/* Adaptive Feedback */}
        <Card className={`p-6 ${
          feedback.type === 'success' ? 'bg-green-50 border-green-200' :
          feedback.type === 'warning' ? 'bg-yellow-50 border-yellow-200' :
          'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-start gap-4">
            {feedback.type === 'success' && <TrendingUp className="w-8 h-8 text-green-600 mt-1" />}
            {feedback.type === 'warning' && <Zap className="w-8 h-8 text-yellow-600 mt-1" />}
            {feedback.type === 'info' && <Target className="w-8 h-8 text-blue-600 mt-1" />}
            <div className="flex-1">
              <h2 className="text-2xl mb-2">{feedback.title}</h2>
              <p className="text-lg text-gray-700">{feedback.message}</p>
            </div>
          </div>
        </Card>

        {/* Weekly Overview Chart */}
        <Card className="p-6">
          <h2 className="text-2xl mb-4">Weekly Overview</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis ticks={[0, 1]} domain={[0, 1]} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border rounded shadow-lg">
                          <p className="font-medium">{data.day}</p>
                          <p className="text-sm text-gray-600">
                            {data.completed ? 'Completed ✓' : 'Not completed'}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="completed" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <p>Last 7 days</p>
            <p>Weekly Goal: {workoutsThisWeek}/{userData.weeklyGoal} ({weeklyConsistency}%)</p>
          </div>
        </Card>

        {/* Weekly Calendar View */}
        <Card className="p-6">
          <h2 className="text-2xl mb-4">This Week</h2>
          <div className="grid grid-cols-7 gap-2">
            {last7Days.map((date) => {
              const workout = userData.workoutHistory.find((w) => w.date === date);
              const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
              const dayNum = new Date(date).getDate();
              const isToday = date === new Date().toISOString().split('T')[0];
              const isCompleted = workout?.completed;

              return (
                <div
                  key={date}
                  className={`p-4 rounded-lg text-center ${
                    isCompleted
                      ? 'bg-green-100 border-2 border-green-500'
                      : isToday
                      ? 'bg-blue-100 border-2 border-blue-500'
                      : 'bg-gray-50 border-2 border-gray-200'
                  }`}
                >
                  <p className="text-xs text-gray-600 mb-1">{dayName}</p>
                  <p className="text-2xl mb-2">{dayNum}</p>
                  {isCompleted ? (
                    <CheckCircle2 className="w-6 h-6 mx-auto text-green-600" />
                  ) : (
                    <div className="w-6 h-6 mx-auto rounded-full border-2 border-gray-300" />
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* User Info */}
        <Card className="p-6">
          <h2 className="text-2xl mb-4">Your Profile</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-lg text-gray-600">Fitness Goal</span>
              <span className="text-lg capitalize">
                {userData.goal?.replace('-', ' ')}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-lg text-gray-600">Fitness Level</span>
              <span className="text-lg capitalize">{userData.fitnessLevel}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-lg text-gray-600">Weekly Goal</span>
              <span className="text-lg">{userData.weeklyGoal} workouts/week</span>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            size="lg"
            variant="outline"
            className="py-6 text-lg"
            onClick={() => navigate('/dashboard')}
          >
            Dashboard
          </Button>
          <Button
            size="lg"
            className="py-6 text-lg"
            onClick={() => navigate('/workout')}
          >
            Start Workout
          </Button>
        </div>
      </div>
    </div>
  );
}
