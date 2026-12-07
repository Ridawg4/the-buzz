import "./css/Shows.css";
import Navbar from "../Components/Navigation/Navbar.jsx";
import LiveShows from "../Components/ShowsPage/LiveShows.jsx";
import AllShows from "../Components/ShowsPage/AllShows.jsx";
import {useEffect, useState} from "react";
import {useContent} from "../Contexts/ContentContext.jsx";
import ShowCard from "../Components/ShowsPage/ShowCard.jsx";
import LoadingCircle from "../Components/LoadingCircle.jsx";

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