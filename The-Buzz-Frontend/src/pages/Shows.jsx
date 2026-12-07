import "./css/Shows.css";
import Navbar from "../Components/Navigation/Navbar.jsx";
import LiveShows from "../Components/ShowsPage/LiveShows.jsx";
import AllShows from "../Components/ShowsPage/AllShows.jsx";
import {useEffect, useState} from "react";
import {useContent} from "../Contexts/ContentContext.jsx";
import ShowCard from "../Components/ShowsPage/ShowCard.jsx";
import LoadingCircle from "../Components/LoadingCircle.jsx";

// Temporary show data until backend integration
const liveShows = [
    {
        showId: 'e10ebc59-ed1a-11f1-af91-bc24110de9f3',
        name: "Morning Buzz",
        host: "DJ Name",
        genre: "Pop / Indie",
        schedule: "Monday, 9 AM - 11 AM",
        description: "Start your morning with The Buzz.",
    },
];

const allShows = [
    {
        showId: 'e10ebc59-ed1a-11f1-af91-bc24110de9f3',
        name: "Morning Buzz",
        host: "DJ Name",
        genre: "Pop / Indie",
        schedule: "Monday, 9 AM - 11 AM",
        description: "Start your morning with The Buzz.",
    },
    {
        showId: 'e10ebc59-ed1a-11f1-af91-bc24110de9f3',
        name: "The Mix",
        host: "DJ Name",
        genre: "Pop",
        schedule: "Tuesday, 2 PM - 4 PM",
        description: "A mix of popular music.",
    },
    {
        showId: 'e10ebc59-ed1a-11f1-af91-bc24110de9f3',
        name: "Late Night Buzz",
        host: "DJ Name",
        genre: "Alternative",
        schedule: "Wednesday, 8 PM - 10 PM",
        description: "Late night music and entertainment.",
    },
    {
        showId: 'e10ebc59-ed1a-11f1-af91-bc24110de9f3',
        name: "Rock Hour",
        host: "DJ Name",
        genre: "Rock",
        schedule: "Thursday, 4 PM - 5 PM",
        description: "An hour of rock music.",
    },
];

function Shows() {
    const {getShowListings} = useContent();
    const [showListings, setShowListings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const getListings = async () => {
        let result = await getShowListings()

        if(result.success) {
            setShowListings(result.data);
            setIsLoading(false);
        } else {
            setIsLoading(true);
        }
    }

    useEffect(() => {
        let showsTimeout = setTimeout(() => {
            getListings()
        })

        return () => {
            clearTimeout(showsTimeout);
        }
    }, [])

    const pageContent = () => {
        if(isLoading){
            return (<div className='centerdiv'><h2>Loading shows...</h2><LoadingCircle /></div> )
        }

        return (
            <>
                <main className="shows-page">

                    <LiveShows shows={showListings} />

                    <hr className="section-divshowIder" />

                    <AllShows shows={showListings} />

                </main>
            </>
        );
    }

    return (<>
        <Navbar />
        {pageContent()}
    </>)
}

export default Shows;