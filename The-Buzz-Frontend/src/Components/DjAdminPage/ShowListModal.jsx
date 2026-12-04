import {useDjActions} from "../../Contexts/DjActionsContext.jsx";
import {useEffect, useState} from "react";
import LoadingCircle from "../LoadingCircle.jsx";
import CreateShow from "./CreateShow.jsx";

function ShowListModal() {
    const {loadUserDjShows, createShow} = useDjActions()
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

    const createShowListing = async (show) => {
        let result = await createShow(show);

        if(result.success) {
            setIsLoading(true)
            let ownedShowsTimeout = setTimeout(() => {
                let result = loadUserDjShows()
                if(result.success) {
                    setOwnedShows(result.shows);
                }
                console.log(ownedShows);
                setIsLoading(false)
            }, 5000)
        }
    }


    if(isLoading) {
        return (<div className="action-widget loading">
            <LoadingCircle />
        </div>)
    }
    return (<div className="action-widget center-children-vertical">
        {(ownedShows.length > 0) ? <p>Shows exist</p> : <CreateShow createShow={createShowListing} />}
    </div>)
}

export default ShowListModal;