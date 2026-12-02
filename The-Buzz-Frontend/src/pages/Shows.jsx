import "./css/Shows.css";
import Navbar from "../Components/Navigation/Navbar.jsx";
import LiveShows from "../Components/ShowsPage/LiveShows.jsx";
import AllShows from "../Components/ShowsPage/AllShows.jsx";

// Temporary show data until backend integration
const liveShows = [
    {
        id: 1,
        name: "Morning Buzz",
        host: "DJ Name",
        genre: "Pop / Indie",
        schedule: "Monday, 9 AM - 11 AM",
        description: "Start your morning with The Buzz.",
    },
];

const allShows = [
    {
        id: 1,
        name: "Morning Buzz",
        host: "DJ Name",
        genre: "Pop / Indie",
        schedule: "Monday, 9 AM - 11 AM",
        description: "Start your morning with The Buzz.",
    },
    {
        id: 2,
        name: "The Mix",
        host: "DJ Name",
        genre: "Pop",
        schedule: "Tuesday, 2 PM - 4 PM",
        description: "A mix of popular music.",
    },
    {
        id: 3,
        name: "Late Night Buzz",
        host: "DJ Name",
        genre: "Alternative",
        schedule: "Wednesday, 8 PM - 10 PM",
        description: "Late night music and entertainment.",
    },
    {
        id: 4,
        name: "Rock Hour",
        host: "DJ Name",
        genre: "Rock",
        schedule: "Thursday, 4 PM - 5 PM",
        description: "An hour of rock music.",
    },
];

function Shows() {
    return (
        <>
            <Navbar />

            <main className="shows-page">

                <LiveShows shows={liveShows} />

                <hr className="section-divider" />

                <AllShows shows={allShows} />

            </main>
        </>
    );
}

export default Shows;