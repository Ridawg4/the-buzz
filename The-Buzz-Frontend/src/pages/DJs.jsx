
import "./css/DJs.css";
import Navbar from "../Components/Navigation/Navbar.jsx";
import LiveDJs from "../Components/DJPage/LiveDJs.jsx";
import AllDJs from "../Components/DJPage/AllDJs.jsx";

// Temporary DJ data until backend integration
const liveDJs = [
    {
        djId: 'e08e2d61-ed1a-11f1-af91-bc24110de9f3',
        name: "DJ Name",
        shows: ["Morning Buzz", "The Mix"],
        genre: "Pop / Indie",
    },
    {
        djId: 'e08e2d61-ed1a-11f1-af91-bc24110de9f3',
        name: "DJ Name",
        shows: ["Late Night Buzz", "Rock Hour"],
        genre: "Rock / Alternative",
    },
];

const allDJs = [
    {
        djId: 'e08e2d61-ed1a-11f1-af91-bc24110de9f3',
        name: "DJ Name",
        shows: ["Show 1", "Show 2", "Show 3"],
        genre: "Hip-Hop",
    },
    {
        djId: 'e08e2d61-ed1a-11f1-af91-bc24110de9f3',
        name: "DJ Name",
        shows: ["Show 1", "Show 2"],
        genre: "Indie",
    },
    {
        djId: 'e08e2d61-ed1a-11f1-af91-bc24110de9f3',
        name: "DJ Name",
        shows: ["Show 1", "Show 2"],
        genre: "Pop",
    },
    {
        djId: 'e08e2d61-ed1a-11f1-af91-bc24110de9f3',
        name: "DJ Name",
        shows: ["Show 1", "Show 2"],
        genre: "Alternative",
    },
    {
        djId: 'e08e2d61-ed1a-11f1-af91-bc24110de9f3',
        name: "DJ Name",
        shows: ["Show 1", "Show 2"],
        genre: "Rock",
    },
    {
        djId: 'e08e2d61-ed1a-11f1-af91-bc24110de9f3',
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

                <hr className="section-divdjIder" />

                <AllDJs djs={allDJs} />

            </main>
        </>
    );
}

export default DJs;