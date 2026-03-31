import { useState, useEffect } from "react";
import { useParams, useNavigate} from "react-router-dom";
import axios from "axios";

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate()

  useEffect(() => {
    axios
      .get(`https://event-management-backend-zg3m.onrender.com/api/events/${id}`)
      .then((response) => setEvent(response.data))
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  if (!event)
    return (
      <div className="flex justify-center items-center h-screen text-gray-700">
        Event not found
      </div>
    );

  const formatDateTime = (dateTime) => {
    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString('en-IN'),
      time: date.toLocaleTimeString('en-IN', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    };
  };

  const { date, time } = formatDateTime(event.dateTime);

  return (
    <div className="flex align-center min-h-screen bg-gradient-to-br from-pink-50 via-white to-pink-100 p-6 flex justify-center">
      <div className="w-full max-w-3xl bg-white/80 backdrop-blur-md shadow-2xl rounded-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 text-transparent bg-clip-text mb-2">
            {event.name}
          </h1>
          <p className="text-xl text-gray-600">
            Organized by <span className="font-semibold text-gray-900">{event.organizer}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 text-center">
          <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
            <p className="text-sm text-gray-600 uppercase tracking-wide font-medium">Date</p>
            <p className="text-2xl font-bold text-gray-900">{date}</p>
          </div>
          <div className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-xl">
            <p className="text-sm text-gray-600 uppercase tracking-wide font-medium">Time</p>
            <p className="text-2xl font-bold text-gray-900">{time}</p>
          </div>
          <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
            <p className="text-sm text-gray-600 uppercase tracking-wide font-medium">Location</p>
            <p className="text-xl font-semibold text-gray-900 truncate">{event.location}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="p-6 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl text-center">
            <p className="text-sm text-gray-600 uppercase tracking-wide font-medium mb-2">Category</p>
            <span className="inline-block px-4 py-2 bg-indigo-100 text-indigo-800 rounded-full text-lg font-semibold">
              {event.category}
            </span>
          </div>
          <div className="p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl text-center">
            <p className="text-sm text-gray-600 uppercase tracking-wide font-medium mb-2">Capacity</p>
            <p className="text-3xl font-bold text-gray-900">{event.capacity}</p>
          </div>
        </div>

        <div className="bg-gray-50/70 p-6 rounded-xl shadow-sm mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            Description
          </h2>
          <p className="text-gray-700 leading-relaxed text-lg">
            {event.description}
          </p>
        </div>
        <button 
  onClick={() => navigate('/')}
  className="group relative p-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
>
  <svg className="w-6 h-6 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
</button>
    </div>

     </div>
  );
};

export default EventDetails;
