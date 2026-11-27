import Signup from './components/signup'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Home from './components/Home'
import MainLayout from './components/MainLayout'
import Login from './components/Login'
import Profile from './components/Profile'
import EditProfile from './components/EditProfile'
import ChatPage from './components/ChatPage'
import ExplorePage from './components/ExplorePage'
import CreatorStudio from './components/CreatorStudio'
import SettingsPage from './components/SettingsPage'
import AdminPanel from './components/AdminPanel'
import { io } from "socket.io-client";
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setSocket } from './redux/soketSlice'
import { setOnlineUsers } from './redux/chatSlice'
import { addNotification } from "./redux/rtnSlice";
import ProtectedRoutes from './components/ProtectedRoute'
import SearchPage from './components/SearchPage'

const browserRouter = createBrowserRouter([
  {
    path: "/",
    element: <ProtectedRoutes> <MainLayout /> </ProtectedRoutes>,
    children: [
      {
        path: '/',
        element: <ProtectedRoutes> <Home /></ProtectedRoutes>
      },
      {
        path: '/explore',
        element: <ProtectedRoutes> <ExplorePage /></ProtectedRoutes>
      },
      {
        path: '/studio',
        element: <ProtectedRoutes> <CreatorStudio /></ProtectedRoutes>
      },
      {
        path: '/profile/:id',
        element: <ProtectedRoutes><Profile /></ProtectedRoutes>
      },
      {
        path: '/account/edit',
        element: <ProtectedRoutes><SettingsPage /></ProtectedRoutes>
      },
      {
        path: '/settings',
        element: <ProtectedRoutes><SettingsPage /></ProtectedRoutes>
      },
      {
        path: '/admin',
        element: <ProtectedRoutes><AdminPanel /></ProtectedRoutes>
      },
      {
        path: '/chat',
        element: <ProtectedRoutes> <ChatPage /></ProtectedRoutes>
      },
      {
        path: '/search',
        element: <ProtectedRoutes> <SearchPage /></ProtectedRoutes>
      },
    ]
  },
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/Signup',
    element: <Signup />
  },
])

function App() {
  const { user } = useSelector(store => store.auth);
  const { socket } = useSelector(store => store.socketio);
  const dispatch = useDispatch();

  useEffect(() => {
    if (user) {
      const socketio = io('http://localhost:8000', {
        query: {
          userId: user?._id
        },
        transports: ['websocket']
      });
      dispatch(setSocket(socketio));

      socketio.on('getOnlineUsers', (onlineUsers) => {
        dispatch(setOnlineUsers(onlineUsers));
      });

      socketio.on('notification', (notification) => {
        dispatch(addNotification(notification));
      });

      return () => {
        socketio.close();
        dispatch(setSocket(null));
      }
    } else if (socket) {
      socket.close();
      dispatch(setSocket(null));
    }
  }, [user, dispatch])

  return <RouterProvider router={browserRouter} />;
}

export default App
