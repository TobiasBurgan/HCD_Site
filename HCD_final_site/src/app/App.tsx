import { RouterProvider } from 'react-router';
import { UserProvider } from './context/UserContext';
import { router } from './routes';
import '../styles/tailwind.css';

export default function App() {
  return (
    <UserProvider>
      <RouterProvider router={router} />
    </UserProvider>
  );
}
