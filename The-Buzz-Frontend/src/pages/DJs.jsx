
import "./css/DJs.css";
import Navbar from "../Components/Navigation/Navbar.jsx";
import LiveDJs from "../Components/DJPage/LiveDJs.jsx";
import AllDJs from "../Components/DJPage/AllDJs.jsx";

// Temporary DJ data until backend integration
const liveDJs = [
    {
        id: 1,
        name: "DJ Name",
        shows: ["Morning Buzz", "The Mix"],
        genre: "Pop / Indie",
    },
    {
        id: 2,
        name: "DJ Name",
        shows: ["Late Night Buzz", "Rock Hour"],
        genre: "Rock / Alternative",
    },
];

const allDJs = [
    {
        id: 3,
        name: "DJ Name",
        shows: ["Show 1", "Show 2", "Show 3"],
        genre: "Hip-Hop",
    },
    {
        id: 4,
        name: "DJ Name",
        shows: ["Show 1", "Show 2"],
        genre: "Indie",
    },
    {
        id: 5,
        name: "DJ Name",
        shows: ["Show 1", "Show 2"],
        genre: "Pop",
    },
    {
        id: 6,
        name: "DJ Name",
        shows: ["Show 1", "Show 2"],
        genre: "Alternative",
    },
    {
        id: 7,
        name: "DJ Name",
        shows: ["Show 1", "Show 2"],
        genre: "Rock",
    },
    {
        id: 8,
        name: "DJ Name",
        shows: ["Show 1", "Show 2"],
        genre: "Electronic",
    },
];

function DJs() {
    return (
        <>
            <Navbar />

            <main className="djs-page">

                <LiveDJs djs={liveDJs} />

                <hr className="section-divider" />

                <AllDJs djs={allDJs} />

            </main>
        </>
    );
}

export default DJs;