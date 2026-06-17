// App.jsx — All routes defined here

import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';

// Public pages
import Home from './pages/Home.jsx';
import Rooms from './pages/Rooms.jsx';
import RoomDetail from './pages/RoomDetail.jsx';
import Menu from './pages/Menu.jsx';
import Gallery from './pages/Gallery.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

// Customer pages
import MyBookings from './pages/MyBookings.jsx';
import MyOrders from './pages/MyOrders.jsx';
import Loyalty from './pages/Loyalty.jsx';
import Notifications from './pages/Notifications.jsx';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminRooms from './pages/admin/Rooms.jsx';
import AdminBookings from './pages/admin/Bookings.jsx';
import AdminMenu from './pages/admin/Menu.jsx';
import AdminOrders from './pages/admin/Orders.jsx';
import AdminGallery from './pages/admin/Gallery.jsx';
import AdminNotifications from './pages/admin/Notifications.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path='/' element={<Home />} />
        <Route path='/rooms' element={<Rooms />} />
        <Route path='/rooms/:id' element={<RoomDetail />} />
        <Route path='/menu' element={<Menu />} />
        <Route path='/gallery' element={<Gallery />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />

        {/* Customer */}
        <Route path='/my-bookings' element={<MyBookings />} />
        <Route path='/my-orders' element={<MyOrders />} />
        <Route path='/loyalty' element={<Loyalty />} />
        <Route path='/notifications' element={<Notifications />} />

        {/* Admin */}
        <Route path='/admin' element={<AdminDashboard />} />
        <Route path='/admin/rooms' element={<AdminRooms />} />
        <Route path='/admin/bookings' element={<AdminBookings />} />
        <Route path='/admin/menu' element={<AdminMenu />} />
        <Route path='/admin/orders' element={<AdminOrders />} />
        <Route path='/admin/gallery' element={<AdminGallery />} />
        <Route path='/admin/notifications' element={<AdminNotifications />} />
      </Routes>
    </>
  );
}