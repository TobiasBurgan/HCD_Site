import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useUser, getTodayWorkout } from '../context/UserContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { CheckCircle2, Circle, Clock, Repeat, Timer, ArrowLeft, Trophy } from 'lucide-react';

export function WorkoutPlanScreen() {
  const navigate = useNavigate();
  const { userData, completeWorkout } = useUser();
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [isWorkoutComplete, setIsWorkoutComplete] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const todayWorkout = userData.workoutHistory.find((w) => w.date === today);
  const wasAlreadyComplete = todayWorkout?.completed || false;

  const exercises = getTodayWorkout(
    userData.fitnessLevel || 'beginner',
    userData.goal || 'general-fitness'
  );

  const currentExercise = exercises[currentExerciseIndex];
  const progress = (completedExercises.length / exercises.length) * 100;

  const handleCompleteExercise = (exerciseId: string) => {
    if (!completedExercises.includes(exerciseId)) {
      const newCompleted = [...completedExercises, exerciseId];
      setCompletedExercises(newCompleted);

      // Move to next exercise
      if (currentExerciseIndex < exercises.length - 1) {
        setCurrentExerciseIndex(currentExerciseIndex + 1);
      } else {
        // All exercises completed
        setIsWorkoutComplete(true);
        if (!wasAlreadyComplete) {
          completeWorkout(today);
        }
      }
    }
  };

  const handleSkipExercise = () => {
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
    }
  };

  const handlePreviousExercise = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(currentExerciseIndex - 1);
    }
  };

  if (isWorkoutComplete || wasAlreadyComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-6 flex items-center justify-center">
        <Card className="max-w-2xl w-full p-12 text-center">
          <Trophy className="w-24 h-24 mx-auto mb-6 text-yellow-500" />
          <h1 className="text-5xl mb-4">Workout Complete!</h1>
          <p className="text-xl text-gray-600 mb-8">
            {wasAlreadyComplete
              ? "You've already completed today's workout. Great job!"
              : "Amazing work! You've completed today's workout!"}
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Button size="lg" variant="outline" className="py-6 text-lg" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="mr-2 h-5 w-5" />
              Dashboard
            </Button>
            <Button size="lg" className="py-6 text-lg" onClick={() => navigate('/progress')}>
              View Progress
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="outline" size="lg" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="mr-2 h-5 w-5" />
            Back
          </Button>
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Exercise {currentExerciseIndex + 1} of {exercises.length}
            </p>
          </div>
          <div className="w-24" /> {/* Spacer for alignment */}
        </div>

        {/* Progress Bar */}
        <Card className="p-6">
          <div className="mb-2">
            <p className="text-sm text-gray-600 mb-1">Overall Progress</p>
            <Progress value={progress} className="h-3" />
          </div>
          <p className="text-sm text-gray-600 text-right">
            {completedExercises.length} of {exercises.length} completed
          </p>
        </Card>

        {/* Current Exercise Card */}
        <Card className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl mb-4">{currentExercise.name}</h1>
            <div className="flex items-center justify-center gap-6 text-2xl text-gray-700">
              {currentExercise.sets && currentExercise.reps && (
                <>
                  <div className="flex items-center gap-2">
                    <Repeat className="w-8 h-8 text-blue-600" />
                    <span>{currentExercise.sets} sets</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-8 h-8 text-blue-600" />
                    <span>{currentExercise.reps} reps</span>
                  </div>
                </>
              )}
              {currentExercise.duration && (
                <div className="flex items-center gap-2">
                  <Timer className="w-8 h-8 text-blue-600" />
                  <span>{currentExercise.duration}s</span>
                </div>
              )}
            </div>
          </div>

          <Card className="p-6 bg-blue-50 border-blue-200 mb-8">
            <h3 className="text-xl mb-3">Instructions</h3>
            <p className="text-lg text-gray-700 leading-relaxed">{currentExercise.description}</p>
          </Card>

          {/* Large Action Buttons */}
          <div className="space-y-4">
            <Button
              size="lg"
              className="w-full text-2xl py-10"
              onClick={() => handleCompleteExercise(currentExercise.id)}
              disabled={completedExercises.includes(currentExercise.id)}
            >
              {completedExercises.includes(currentExercise.id) ? (
                <>
                  <CheckCircle2 className="mr-3 h-8 w-8" />
                  Completed
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-3 h-8 w-8" />
                  Mark as Complete
                </>
              )}
            </Button>

            <div className="grid grid-cols-2 gap-4">
              <Button
                size="lg"
                variant="outline"
                className="py-8 text-lg"
                onClick={handlePreviousExercise}
                disabled={currentExerciseIndex === 0}
              >
                Previous
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="py-8 text-lg"
                onClick={handleSkipExercise}
                disabled={currentExerciseIndex === exercises.length - 1}
              >
                Skip
              </Button>
            </div>
          </div>
        </Card>

        {/* All Exercises List */}
        <Card className="p-6">
          <h2 className="text-2xl mb-4">Exercise List</h2>
          <div className="space-y-3">
            {exercises.map((exercise, index) => (
              <button
                key={exercise.id}
                className={`w-full text-left p-4 rounded-lg transition-all ${index === currentExerciseIndex
                    ? 'bg-blue-100 border-2 border-blue-600'
                    : completedExercises.includes(exercise.id)
                      ? 'bg-green-50 border-2 border-green-600'
                      : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  }`}
                onClick={() => setCurrentExerciseIndex(index)}
              >
                <div className="flex items-center">
                  {completedExercises.includes(exercise.id) ? (
                    <CheckCircle2 className="w-8 h-8 mr-4 text-green-600" />
                  ) : (
                    <Circle className="w-8 h-8 mr-4 text-gray-400" />
                  )}
                  <div className="flex-1">
                    <p className="text-lg">{exercise.name}</p>
                    <p className="text-sm text-gray-600">
                      {exercise.sets && exercise.reps
                        ? `${exercise.sets} sets × ${exercise.reps} reps`
                        : `${exercise.duration}s`}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
