import {useEffect, useState} from "react";
import LoadingCircle from "../LoadingCircle.jsx";
import "../../pages/css/Shows.css"

function ShowsPopup({showId}) {
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);
    const [show, setShow] = useState(null);

    const getShowEntry = async () => {
        return await fetch("http://localhost:8080/api/v1/shows/" + showId, {
            method: "GET",
            credentials: "include"
        }).then(response => {
            if(response.ok) {
                return response.json().then(data => {
                    console.log(data)
                    setShow(data);
                    setIsLoading(false)
                })
            }
            if(response.status === 404) {
                setError(true)
                setIsLoading(false)
            }
        });
    }

    useEffect(() => {
        let timeout = setTimeout(getShowEntry, 5000);

        return () => clearTimeout(timeout);
    }, [])

    if(isLoading) {
        return (<div><LoadingCircle /></div>)
    }
    if(error) {
        return (<p>Could not load content</p>)
    }
    return (<div className="show-card-popup">
        <h3>{show.title}</h3>
        <p className="show-host">
            Hosted by: {show.host}
        </p>
        <p className="show-description">
            {show.description}
        </p>
    </div>)
}

export default ShowsPopup;