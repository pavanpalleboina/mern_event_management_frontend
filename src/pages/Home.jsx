import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import axios from "axios"
import { BellIcon, XMarkIcon } from "@heroicons/react/24/outline"
import { ToastContainer, toast } from "react-toastify"
import { useAuth } from "../context/UserContext"

const Home = () => {
  
  const [events, setEvents] = useState([])
  const navigate = useNavigate()
  const { user, fetchUserProfile } = useAuth()

  
  const [loadingEvents, setLoadingEvents] = useState(false)
  const [searching, setSearching] = useState(false)

 
  const [searchQuery, setSearchQuery] = useState("")
  const [searchDate, setSearchDate] = useState("")

 
  const [currentPage, setCurrentPage] = useState(1)
  const eventsPerPage = 10

  
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)

  
  const [showEdit, setShowEdit] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)
  const [editForm, setEditForm] = useState({
    name: "",
    date: "",
    location: "",
    description: "",
  })

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    setLoadingEvents(true)
    try {
      const res = await axios.get("https://event-management-backend-zg3m.onrender.com/api/events")
      setEvents(res.data)
    } catch (err) {
      console.error(err)
      toast.error("Failed to load events.")
    } finally {
      setLoadingEvents(false)
    }
  }

  const handleSearch = async () => {
    setSearching(true)
    try {
      const params = {}
      if (searchQuery) params.name = searchQuery
      if (searchDate) params.date = searchDate

      const res = await axios.get("https://event-management-backend-zg3m.onrender.com/api/events/search", {
        params,
      })
      setEvents(res.data)
      setCurrentPage(1)
    } catch (err) {
      console.error(err)
      toast.error("Search failed. Please try again.")
    } finally {
      setSearching(false)
    }
  }


  const openEdit = (e) => {
  setSelectedEvent(e)

  setEditForm({
    name: e.name || "",
  organizer: e.organizer || "",  // ✅ Already present in openEdit
  date: e.date ? e.date.split("T")[0] : "",
  location: e.location || "",
  description: e.description || "",
  })

  setShowEdit(true)
}


  const handleEditSubmit = async (e) => {
  e.preventDefault()

  if (!localStorage.getItem("token")) {
    console.log("user is not there")
    toast.error("You must be logged in to edit an event.")
    navigate("/")
    return
  }

  if (!selectedEvent?._id) {
    toast.error("No event selected for editing.")
    return
  }

  setSavingEdit(true)

  try {
    await axios.put(
      `https://event-management-backend-zg3m.onrender.com/api/events/edit?eventId=${selectedEvent._id}`,
      {
        name: editForm.name.trim(),
        organizer: editForm.organizer.trim(),
        date: editForm.date,
        location: editForm.location.trim(),
        description: editForm.description.trim(),
      },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    )

    toast.success("Event updated successfully")

    await fetchEvents()
    setShowEdit(false)
    setSelectedEvent(null)
  } catch (err) {
    console.error("update event error", err.response?.data || err)
    toast.error("Failed to update event. Please try again.")
  } finally {
    setSavingEdit(false)
    
  }
}


  const DeleteEvent = (_id)=>{
    if (window.confirm("Are you sure you want to delete")){
        fetch("https://event-management-backend-zg3m.onrender.com/api/events/"+_id,{
          method:"DELETE"
        })
        .then((res)=>{
          toast.success("Event deleted successfully")
          navigate('/login')
        })
        .catch((error)=>console.log(error.message))
    }
  }

  const totalEvents = events.length
  const upcomingEvents = useMemo(() => 
    events.filter((e) => new Date(e.dateTime || e.date) > new Date()).length, 
  [events])
  const totalAttendees = useMemo(() => 
    events.reduce((acc, e) => acc + (e.attendees?.length || 0), 0), 
  [events])

  const totalPages = Math.ceil(totalEvents / eventsPerPage)
  const indexOfLastEvent = currentPage * eventsPerPage
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage
  const currentEvents = events.slice(indexOfFirstEvent, indexOfLastEvent)
  const isEmpty = !loadingEvents && totalEvents === 0

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-pretty text-3xl font-extrabold text-gray-900 sm:text-4xl">Events Dashboard</h1>
          <div className="flex items-center gap-3">
          </div>
        </header>
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-blue-600 p-5 text-white shadow">
            <div className="text-sm font-medium opacity-90">Total Events</div>
            <div className="mt-2 text-3xl font-bold">{totalEvents}</div>
          </div>
          <div className="rounded-xl bg-green-600 p-5 text-white shadow">
            <div className="text-sm font-medium opacity-90">Upcoming</div>
            <div className="mt-2 text-3xl font-bold">{upcomingEvents}</div>
          </div>
          <div className="rounded-xl bg-pink-600 p-5 text-white shadow">
            <div className="text-sm font-medium opacity-90">Attendees</div>
            <div className="mt-2 text-3xl font-bold">{totalAttendees}</div>
          </div>
        </section>

        <section className="mb-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <input
              type="text"
              placeholder="Search by name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-500 sm:max-w-sm"
            />
            <input
              type="date"
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-500 sm:max-w-xs"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={searching}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {searching && (
              <svg className="mr-2 h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            Search
          </button>
          <Link to="/create" className="sm:ml-auto">
            <button className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
              + Create Event
            </button>
          </Link>
        </section>

        
        {loadingEvents ? (
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4 font-medium text-gray-700">Name</th>
                  <th className="p-4 font-medium text-gray-700">Organizer</th>
                  <th className="p-4 font-medium text-gray-700">Description</th>
                  <th className="p-4 font-medium text-gray-700">Location</th>
                  <th className="p-4 font-medium text-gray-700">Date</th>
                  <th className="p-4 font-medium text-gray-700">Capacity</th>
                  <th className="p-4 font-medium text-gray-700">Category</th>
                  <th className="p-4 text-center font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse border-t">
                    <td className="p-4"><div className="h-4 w-48 bg-gray-200 rounded"></div></td>
                    <td className="p-4"><div className="h-4 w-32 bg-gray-200 rounded"></div></td>
                    <td className="p-4"><div className="h-4 w-32 bg-gray-200 rounded"></div></td>
                    <td className="p-4"><div className="h-4 w-24 bg-gray-200 rounded"></div></td>
                    <td className="p-4"><div className="h-4 w-12 bg-gray-200 rounded"></div></td>
                    <td className="p-4"><div className="h-4 w-20 bg-gray-200 rounded"></div></td>
                    
                    
                    <td className="p-4 text-center">
                      <div className="flex gap-1 justify-center">
                        <div className="h-8 w-16 bg-gray-200 rounded"></div>
                        <div className="h-8 w-12 bg-gray-200 rounded"></div>
                        <div className="h-8 w-16 bg-gray-200 rounded"></div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : isEmpty ? (
          <div className="mx-auto w-full rounded-2xl bg-white p-10 text-center shadow">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-blue-600/10 p-2">
              <svg className="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-6 4h6M9 9h6m-7 8a9 9 0 1118 0 9 9 0 01-18 0z" />
              </svg>
            </div>
            <h2 className="mb-2 text-xl font-bold text-gray-900">No Events Created</h2>
            <p className="mb-6 text-sm text-gray-600">Click below to create your first event.</p>
            <Link to="/create">
              <button className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700">
                + Create Event
              </button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4 font-medium text-gray-700">Name</th>
                  <th className="p-4 font-medium text-gray-700">Organizer</th>
                  <th className="p-4 font-medium text-gray-700">Description</th>
                  <th className="p-4 font-medium text-gray-700">Location</th>
                  <th className="p-4 font-medium text-gray-700">Date</th>
                  <th className="p-4 font-medium text-gray-700">Capacity</th>
                  <th className="p-4 font-medium text-gray-700">Category</th>
                  <th className="p-4 text-center font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentEvents.map((event) => (
                  <tr key={event._id} className="border-t hover:bg-gray-50">
                    <td className="p-4 font-medium text-gray-900">{event.name}</td>
                    <td className="p-4 font-medium text-gray-900">{event.organizer}</td>
                    <td className="p-4 text-gray-700 truncate max-w-xs">{event.description}</td>
                    <td className="p-4 text-gray-700 truncate max-w-xs">{event.location}</td>
                    <td className="p-4 text-gray-700">
                      {new Date(event.dateTime || event.date).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-gray-600 font-medium">{event.capacity}</td>
                    <td className="p-4">
                      <span className="inline-block px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">
                        {event.category}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <Link to={`/event/${event._id}`}>
                          <button className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-700">
                            View
                          </button>
                        </Link>
                        <button
                          onClick={() => openEdit(event)}
                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick = {()=>DeleteEvent(event._id)}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isEmpty && !loadingEvents && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:bg-gray-300 disabled:opacity-50"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }).map((_, i) => {
              const page = i + 1
              const isActive = page === currentPage
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    isActive ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                  }`}
                >
                  {page}
                </button>
              )
            })}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:bg-gray-300 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {showDelete && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Confirm Delete</h2>
              <button
                onClick={() => setShowDelete(false)}
                className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            <p className="mb-6 text-sm text-gray-700">
              Are you sure you want to delete <span className="font-semibold text-gray-900">"{selectedEvent?.name}"</span>?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDelete(false)}
                className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteEvent} 
                disabled={deleting}
                className="inline-flex items-center rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <svg className="mr-2 h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>}
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showEdit && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleEditSubmit} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Edit Event</h2>
              <button
                type="button"
                onClick={() => setShowEdit(false)}
                className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">Name</label>
                <input
                  id="name"
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="date" className="mb-1 block text-sm font-medium text-gray-700">Date</label>
                <input
                  id="date"
                  type="date"
                  value={editForm.date}
                  onChange={(e) => setEditForm((f) => ({ ...f, date: e.target.value }))}
                  required
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="location" className="mb-1 block text-sm font-medium text-gray-700">Location</label>
                <input
                  id="location"
                  type="text"
                  value={editForm.location}
                  onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))}
                  required
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="description" className="mb-1 block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  id="description"
                  rows="3"
                  value={editForm.description}
                  onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                  required
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-vertical"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowEdit(false)}
                className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {savingEdit && <svg className="mr-2 h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>}
                {savingEdit ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
      <ToastContainer />
    </div>
  )
}

export default Home
