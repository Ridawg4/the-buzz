import "./css/Shows.css";
import Navbar from "../Components/Navigation/Navbar.jsx";
import LiveShows from "../Components/ShowsPage/LiveShows.jsx";
import AllShows from "../Components/ShowsPage/AllShows.jsx";
import {useEffect, useState} from "react";
import {useContent} from "../Contexts/ContentContext.jsx";
import ShowCard from "../Components/ShowsPage/ShowCard.jsx";
import LoadingCircle from "../Components/LoadingCircle.jsx";
import ShowDetailsPopup from "../Components/ShowsPage/ShowDetailsPopup.jsx";

function Shows() {
    const {getShowListings, getShowLikes} = useContent();
    const [showListings, setShowListings] = useState([]);
    const [showLikes, setShowLikes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForPopup, setShowForPopup] = useState({});
    const [showLikeDetails, setShowLikeDetails] = useState({});
    const [isShowPopupVisible, setIsShowPopupVisible] = useState(false);

    const getListings = async () => {
        let result = await getShowListings()

        if(result.success) {
            setShowListings(result.data);
            setIsLoading(false);
        } else {
            setIsLoading(true);
        }
    }

    const getListingLikes = async () => {
        let result = await getShowLikes()

        if(result.success) {
            setShowLikes(result.data);
            setIsLoading(false);
        } else {
            setIsLoading(true);
        }
    }

    const closeDetails = () => {

        setShowForPopup(null)
        setShowLikeDetails(null)
        setIsShowPopupVisible(false)
    }

    const showShowDetailsPopup = (show, likeCount, liked) => {
        setShowForPopup(show);
        setShowLikeDetails({likeCount, liked});

        setIsShowPopupVisible(true)
    }

    useEffect(() => {
        let showsTimeout = setTimeout(() => {
            getListings()
        })
        let likesTimeout = setTimeout(() => {
            getListingLikes()
        })

        return () => {
            clearTimeout(showsTimeout);
            clearTimeout(likesTimeout);
        }
    }, [])

    const isShowDetailsVisible = () => {
        if(isShowPopupVisible) {
            return (<><ShowDetailsPopup show={showForPopup} likeDetails={showLikeDetails} closeDetails={closeDetails} /></>)
        } else {
            return null;
        }
    }

    const pageContent = () => {
        if(isLoading) {
            return (<div className='centerdiv'><h2>Loading shows...</h2><LoadingCircle/></div>)
        }

        return (
            <>
                {isShowDetailsVisible()}
                <main className="shows-page">

                    <LiveShows shows={showListings} />

                    <hr className="section-divshowIder" />

                    <AllShows shows={showListings} likes={showLikes} showPopupCallback={showShowDetailsPopup}/>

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