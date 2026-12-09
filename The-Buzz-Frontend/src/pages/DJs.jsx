import "./css/DJs.css";
import Navbar from "../Components/Navigation/Navbar.jsx";
import LiveDJs from "../Components/DJPage/LiveDJs.jsx";
import AllDJs from "../Components/DJPage/AllDJs.jsx";
import {useContext, useEffect, useState} from "react";
import {useContent} from "../Contexts/ContentContext.jsx";
import LoadingCircle from "../Components/LoadingCircle.jsx";
import DjDetailsPopup from "../Components/DJPage/DjDetailsPopup.jsx";


function DJs() {
    const {getDjProfiles} = useContent();
    const [djProfiles, setDjProfiles] = useState([]);
    const [isLoading, setIsLoading] = useState([]);
    const [djForPopup, setDjForPopup] = useState({});
    const [djLikeDetails, setDjLikeDetails] = useState({});
    const [isDjPopupVisible, setIsDjPopupVisible] = useState(false);

    const loadDjProfiles = async () => {
        let result = await getDjProfiles();

        if(result.success) {
            setDjProfiles(result.data);
            setIsLoading(false)
        } else {
            setIsLoading(true)
        }
    }

    const showDjDetailsPopup = (dj) => {
        setDjForPopup(dj)
        setIsDjPopupVisible(true)
    }

    const closePopup = () => {
        setDjForPopup(null)
        setIsDjPopupVisible(false)
    }

    useEffect(() => {
        let djTimeout = setTimeout(() => {
            loadDjProfiles()
        })

        return () => {
            clearTimeout(djTimeout)
        }
    }, [])

    const showContent = () => {
        if(isLoading) {
            return (<div className='centerdiv'><h2>Loading DJs...</h2><LoadingCircle /></div> )
        }
        return (
            <>
                {isDjPopupVisible && <DjDetailsPopup dj={djForPopup} likeDetails={djLikeDetails} closeDetails={closePopup} /> }
                <main className="djs-page">

                    <AllDJs djs={djProfiles} djPopupCallback={showDjDetailsPopup}/>

                </main>
            </>
        );
    }
    return (
        <>
            <Navbar />
            {showContent()}
        </>
    );
}

export default DJs;