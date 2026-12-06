import {useEffect, useState} from "react";
import "../../pages/css/ModerationReportPopups.css"
import LoadingCircle from "../LoadingCircle.jsx";
import {useModeration} from "../../Contexts/ModerationContext.jsx";

function DjPopup({ djId }) {
    const [isLoading, setIsLoading] = useState(true);
    const [isError, setIsError] = useState(false);
    const [dj, setDj] = useState(true);

    const getUserDetailsForUser = async () => {
        let result = await fetch("http://localhost:8080/api/v1/dj/" + djId, {
            method: "GET",
            credentials: "include",
        }).then((res) => {
            if(res.ok) {
                res.json().then((data) => {
                    setDj(data);
                })
            } else {
                setIsError(true)
            }
        });

        setIsLoading(false);
    }

    useEffect(() => {
        let timeout = setTimeout(getUserDetailsForUser, 5000)

        return () => {
            clearTimeout(timeout)
        }
    }, [])

    if(isLoading) {
        return (<LoadingCircle />)
    } if(isError) {
        return (<p>Could not load content</p>)
    }
    return ( <div className="dj-popup">
        <img className="popup-profile-picture" src={"http://localhost:8080/api/v1/content/dj/load-profile-picture?djId=" + djId}></img>
        <p>{dj.name}</p>
        <p>{dj.genre}</p>
    </div> )
}

export default DjPopup;