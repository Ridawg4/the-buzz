import {useDjActions} from "../../Contexts/DjActionsContext.jsx";
import {useEffect, useState} from "react";
import LoadingCircle from "../LoadingCircle.jsx";

function ShowListModal() {
    const {loadUserDjShows} = useDjActions()
    const [ownedShows, setOwnedShows] = useState([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        let ownedShowsTimeout = setTimeout(() => {
            let result = loadUserDjShows()
            if(result.success) {
                setOwnedShows(result.shows);
            }
            console.log(ownedShows);
            setIsLoading(false)
        }, 5000)

        return () => clearTimeout(ownedShowsTimeout)
    }, [])


    if(isLoading) {
        return (<div className="action-widget loading">
            <LoadingCircle />
        </div>)
    }
    return (<div className="action-widget">
        {(ownedShows.length > 0) ? <p>Shows exist</p> : <p>Must create a show</p>}
    </div>)
}

export default ShowListModal;