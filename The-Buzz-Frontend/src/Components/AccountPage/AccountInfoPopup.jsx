import {useEffect, useState} from "react";
import "../../pages/css/ModerationReportPopups.css"
import LoadingCircle from "../LoadingCircle.jsx";
import {useContent} from "../../Contexts/ContentContext.jsx";

function AccountInfoPopup({ userId }) {
    const [isLoading, setIsLoading] = useState(true);
    const [userObject, setUserObject] = useState(true);
    const { loadUserDetails } = useContent()

    const getUserDetailsForUser = async () => {
        setUserObject(await loadUserDetails(userId));
        setIsLoading(false);
    }

    const getUserInfoPopup = () => {
        if(!isLoading) {
           return ( <div className="comment-account-info-popup">
                <img className="popup-profile-picture" src={"http://localhost:8080/api/v1/content/user/load-profile-picture?userId=" + userId}></img>
                <p>{userObject.username}</p>
            </div> )
        } else {
            return (<LoadingCircle />)
        }
    }

    useEffect(() => {
        getUserDetailsForUser()
    }, [])

    return(getUserInfoPopup())
}

export default AccountInfoPopup;