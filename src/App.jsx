import { BrowserRouter,Routes,Route, Navigate } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import Navbar from './pages/Navbar';
import Home from './pages/Home';
import CreateEvent from './pages/CreateEvent';
import Login from './pages/Login';
import Register from './pages/Register';
import EventDetails from './pages/EventDetails';

function App() {
  return (
    <UserProvider>
        <BrowserRouter>
        <Navbar/>
        <Routes>
          <Route path='/login' element={<Login/>}/>
          <Route path='/register' element={<Register/>}/>
          <Route path='/' element={<Home/>}/>
          <Route path='/create' element={<CreateEvent/>}/>
          <Route path='/event/:id' element={<EventDetails/>}/>
        </Routes>
          
        </BrowserRouter>
        
      </UserProvider>
  );
}

export default App;
