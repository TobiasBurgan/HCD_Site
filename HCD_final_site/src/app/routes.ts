import { createBrowserRouter } from 'react-router';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { Dashboard } from './screens/Dashboard';
import { WorkoutPlanScreen } from './screens/WorkoutPlanScreen';
import { ProgressTrackingScreen } from './screens/ProgressTrackingScreen';
import { RootLayout } from './components/RootLayout';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      {
        index: true,
        Component: OnboardingScreen,
      },
      {
        path: 'dashboard',
        Component: Dashboard,
      },
      {
        path: 'workout',
        Component: WorkoutPlanScreen,
      },
      {
        path: 'progress',
        Component: ProgressTrackingScreen,
      },
    ],
  },
]);
