import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react'

export type FitnessGoal = 'weight-loss' | 'muscle-gain' | 'general-fitness' | 'flexibility';
export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';

export interface AccessibilityPreferences {
  largeText: boolean;
  highContrast: boolean;
  audioGuidance: boolean;
}

export interface WorkoutDay {
  date: string;
  completed: boolean;
  exercises: Exercise[];
}

export interface Exercise {
  id: string;
  name: string;
  sets?: number;
  reps?: number;
  duration?: number; // in seconds
  description: string;
}

export interface UserData {
  hasCompletedOnboarding: boolean;
  goal?: FitnessGoal;
  fitnessLevel?: FitnessLevel;
  accessibility: AccessibilityPreferences;
  workoutHistory: WorkoutDay[];
  currentStreak: number;
  weeklyGoal: number; // workouts per week
}

interface UserContextType {
  userData: UserData;
  updateUserData: (data: Partial<UserData>) => void;
  completeWorkout: (date: string) => void;
  calculateStreak: () => number;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const defaultUserData: UserData = {
  hasCompletedOnboarding: false,
  accessibility: {
    largeText: false,
    highContrast: false,
    audioGuidance: false,
  },
  workoutHistory: [],
  currentStreak: 0,
  weeklyGoal: 3,
};

export function UserProvider({ children }: { children: ReactNode }) {
  const [userData, setUserData] = useState<UserData>(() => {
    const stored = localStorage.getItem('fitnessAppUserData');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return defaultUserData;
      }
    }
    return defaultUserData;
  });

  useEffect(() => {
    localStorage.setItem('fitnessAppUserData', JSON.stringify(userData));
  }, [userData]);

  const updateUserData = (data: Partial<UserData>) => {
    setUserData(prev => ({ ...prev, ...data }));
  };

  const completeWorkout = (date: string) => {
    setUserData(prev => {
      const existingWorkoutIndex = prev.workoutHistory.findIndex(w => w.date === date);
      let newHistory = [...prev.workoutHistory];

      if (existingWorkoutIndex >= 0) {
        newHistory[existingWorkoutIndex] = { ...newHistory[existingWorkoutIndex], completed: true };
      } else {
        newHistory.push({
          date,
          completed: true,
          exercises: getTodayWorkout(prev.fitnessLevel || 'beginner', prev.goal || 'general-fitness'),
        });
      }

      const newStreak = calculateStreakFromHistory(newHistory);

      return {
        ...prev,
        workoutHistory: newHistory,
        currentStreak: newStreak,
      };
    });
  };

  const calculateStreak = () => {
    return calculateStreakFromHistory(userData.workoutHistory);
  };

  return (
    <UserContext.Provider value={{ userData, updateUserData, completeWorkout, calculateStreak }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
}

// Helper function to calculate streak
function calculateStreakFromHistory(history: WorkoutDay[]): number {
  if (history.length === 0) return 0;

  const completedDates = history
    .filter(w => w.completed)
    .map(w => new Date(w.date))
    .sort((a, b) => b.getTime() - a.getTime());

  if (completedDates.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < completedDates.length; i++) {
    const workoutDate = new Date(completedDates[i]);
    workoutDate.setHours(0, 0, 0, 0);

    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() - streak);

    const diffDays = Math.floor((expectedDate.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      streak++;
    } else if (diffDays > 0) {
      break;
    }
  }

  return streak;
}

// Helper function to get today's workout based on level and goal
export function getTodayWorkout(level: FitnessLevel, goal: FitnessGoal): Exercise[] {
  const workouts: Record<FitnessLevel, Record<FitnessGoal, Exercise[]>> = {
    beginner: {
      'weight-loss': [
        { id: '1', name: 'Jumping Jacks', duration: 60, description: 'Keep a steady pace, arms fully extended' },
        { id: '2', name: 'Bodyweight Squats', sets: 2, reps: 10, description: 'Keep your back straight, knees behind toes' },
        { id: '3', name: 'Walking', duration: 600, description: 'Brisk pace for 10 minutes' },
        { id: '4', name: 'Plank Hold', duration: 20, description: 'Keep core tight, body in straight line' },
      ],
      'muscle-gain': [
        { id: '1', name: 'Push-ups', sets: 3, reps: 8, description: 'Keep elbows at 45 degrees, full range of motion' },
        { id: '2', name: 'Bodyweight Squats', sets: 3, reps: 12, description: 'Go as low as comfortable' },
        { id: '3', name: 'Plank Hold', duration: 30, description: 'Engage core and glutes' },
        { id: '4', name: 'Lunges', sets: 2, reps: 8, description: '8 reps per leg, alternating' },
      ],
      'general-fitness': [
        { id: '1', name: 'Arm Circles', duration: 30, description: 'Forward and backward' },
        { id: '2', name: 'Bodyweight Squats', sets: 2, reps: 10, description: 'Controlled movement' },
        { id: '3', name: 'Wall Push-ups', sets: 2, reps: 10, description: 'Hands shoulder-width apart' },
        { id: '4', name: 'Marching in Place', duration: 120, description: 'Lift knees high' },
      ],
      'flexibility': [
        { id: '1', name: 'Neck Rolls', duration: 30, description: 'Gentle circular motions' },
        { id: '2', name: 'Shoulder Stretches', duration: 60, description: 'Hold each stretch for 15 seconds' },
        { id: '3', name: 'Seated Hamstring Stretch', duration: 45, description: 'Reach toward toes, no bouncing' },
        { id: '4', name: 'Cat-Cow Stretch', sets: 2, reps: 10, description: 'Slow and controlled movements' },
      ],
    },
    intermediate: {
      'weight-loss': [
        { id: '1', name: 'Burpees', sets: 3, reps: 10, description: 'Full range of motion, controlled pace' },
        { id: '2', name: 'Mountain Climbers', duration: 45, description: 'Keep hips level' },
        { id: '3', name: 'Jump Squats', sets: 3, reps: 12, description: 'Land softly' },
        { id: '4', name: 'High Knees', duration: 60, description: 'Fast pace, stay light on feet' },
      ],
      'muscle-gain': [
        { id: '1', name: 'Push-ups', sets: 4, reps: 15, description: 'Full range of motion' },
        { id: '2', name: 'Pike Push-ups', sets: 3, reps: 10, description: 'Target shoulders' },
        { id: '3', name: 'Bulgarian Split Squats', sets: 3, reps: 12, description: '12 reps per leg' },
        { id: '4', name: 'Plank to Downward Dog', sets: 3, reps: 10, description: 'Slow transitions' },
      ],
      'general-fitness': [
        { id: '1', name: 'Jumping Jacks', duration: 90, description: 'Warm up the body' },
        { id: '2', name: 'Push-ups', sets: 3, reps: 12, description: 'Maintain form' },
        { id: '3', name: 'Squats', sets: 3, reps: 15, description: 'Deep squats' },
        { id: '4', name: 'Plank', duration: 45, description: 'Strong core engagement' },
      ],
      'flexibility': [
        { id: '1', name: 'Sun Salutations', sets: 3, reps: 5, description: 'Flow through each position' },
        { id: '2', name: 'Pigeon Pose', duration: 60, description: '30 seconds per side' },
        { id: '3', name: 'Forward Fold', duration: 45, description: 'Relax into the stretch' },
        { id: '4', name: 'Spinal Twists', sets: 2, reps: 10, description: 'Gentle rotation' },
      ],
    },
    advanced: {
      'weight-loss': [
        { id: '1', name: 'Burpee Box Jumps', sets: 4, reps: 12, description: 'Explosive power' },
        { id: '2', name: 'Sprint Intervals', duration: 180, description: '30 sec sprint, 30 sec rest x 3' },
        { id: '3', name: 'Jump Lunges', sets: 4, reps: 20, description: '10 per leg, alternating' },
        { id: '4', name: 'Mountain Climbers', duration: 90, description: 'Maximum speed' },
      ],
      'muscle-gain': [
        { id: '1', name: 'One-Arm Push-ups', sets: 4, reps: 8, description: '8 reps per arm' },
        { id: '2', name: 'Pistol Squats', sets: 4, reps: 10, description: '10 reps per leg' },
        { id: '3', name: 'Handstand Push-ups', sets: 3, reps: 8, description: 'Use wall for support if needed' },
        { id: '4', name: 'L-Sit Hold', duration: 30, description: 'Engage core fully' },
      ],
      'general-fitness': [
        { id: '1', name: 'Burpees', sets: 4, reps: 15, description: 'Full intensity' },
        { id: '2', name: 'Jump Squats', sets: 4, reps: 20, description: 'Explosive movement' },
        { id: '3', name: 'Diamond Push-ups', sets: 4, reps: 15, description: 'Hands together' },
        { id: '4', name: 'Plank Jacks', duration: 60, description: 'Fast pace' },
      ],
      'flexibility': [
        { id: '1', name: 'Advanced Yoga Flow', duration: 300, description: '5 minute complete flow' },
        { id: '2', name: 'Full Splits Practice', duration: 90, description: 'Both legs' },
        { id: '3', name: 'Bridge to Wheel', sets: 3, reps: 5, description: 'Deep backbends' },
        { id: '4', name: 'Shoulder Dislocates', sets: 3, reps: 15, description: 'Use resistance band' },
      ],
    },
  };

  return workouts[level][goal];
}
