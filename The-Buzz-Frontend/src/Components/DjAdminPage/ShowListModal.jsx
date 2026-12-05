import {useDjActions} from "../../Contexts/DjActionsContext.jsx";
import {useEffect, useState} from "react";
import LoadingCircle from "../LoadingCircle.jsx";
import CreateShow from "./CreateShow.jsx";
import EditShowCard from "../ShowsPage/EditShowCard.jsx";
import EditShow from "./EditShow.jsx";

function ShowListModal() {
    const {loadUserDjShows, createShow, showsOwned, editShow, deleteShow, uploadEpisodeAudio, deleteShowAudio, modifyShowVisibility, changeShowsOwnedVisibility} = useDjActions()
    const [isLoading, setIsLoading] = useState(true)
    const [creatingShow, setCreatingShow] = useState(false)
    const [editingShow, setEditingShow] = useState(false)
    const [editedShowObject, setEditedShowObject] = useState({})
    const [modifiedEditedShow, setModifiedEditedShow] = useState({})

    useEffect(() => {
        let ownedShowsTimeout = setTimeout(() => {
            let result = loadUserDjShows()
            result.then((result) => {
                if(result.success) {
                    setIsLoading(false)
                }
            })
        }, 5000)

        return () => clearTimeout(ownedShowsTimeout)
    }, [])

    const initEditShowPanel = (show) => {
        setEditedShowObject(show)
        setModifiedEditedShow(show)

        setEditingShow(true)
    }

    const createShowListing = async (show) => {
        let result = await createShow(show);
        setCreatingShow(false)

        if(result.success) {
            setIsLoading(true)
            let ownedShowsTimeout = setTimeout(() => {
                let result = loadUserDjShows()
                if(result.success) {
                    // setOwnedShows(result.shows);
                }
                console.log(showsOwned);
                setIsLoading(false)
            }, 5000)
        }
    }

    const showCreateShowScreen = () => {
        setCreatingShow(true)
    }

    const closeEditing = () => {
        setEditedShowObject({})
        setEditingShow(false)
    }

    const saveChanges = async () => {
        let result = await editShow(modifiedEditedShow)

        if(result.success) {
            setIsLoading(true)
            let ownedShowsTimeout = setTimeout(() => {
                let result = loadUserDjShows()
                if(result.success) {
                    // setOwnedShows(result.shows);
                }
                console.log(showsOwned);
                closeEditing()
                setIsLoading(false)
            }, 5000)
        }
    }

    const confirmDeleteShow = async (show) => {
        let result = await deleteShow(show)

        if(result.success) {
            setIsLoading(true)
            let ownedShowsTimeout = setTimeout(() => {
                let result = loadUserDjShows()
                if(result.success) {
                    // setOwnedShows(result.shows);
                }
                console.log(showsOwned);
                closeEditing()
                setIsLoading(false)
            }, 5000)
        }
    }

    const flipShowVisibility = async (show, isVisible) => {
        let result = await modifyShowVisibility(show, isVisible)

        if(result.success) {
            changeShowsOwnedVisibility(show, isVisible)
        }
        return result;
    }

    const confirmDeleteEpisode = async (show) => {
        let result = await deleteShowAudio(show)
    }

    if(isLoading) {
        return (<div className="action-widget loading">
            <LoadingCircle />
        </div>)
    }
    if(showsOwned.length <= 0) {
        return (<div className="action-widget center-children-vertical">
            <CreateShow createShow={createShowListing} />
        </div>)
    }
    if(creatingShow) {
        return (<div className="action-widget center-children-vertical">
            <CreateShow createShow={createShowListing} hasAtLeastOneShow={true} closeModal={setCreatingShow} />
        </div>)
    }
    if(editingShow) {
        return (<div className="action-widget column-display">
            <div className="action-header editing">
                <button onClick={closeEditing}>Back</button>
                <h3>Editing: {editedShowObject.title}</h3>
                <button onClick={saveChanges}>Save Changes</button>
            </div>
            <EditShow show={editedShowObject} setModifiedEditedShow={setModifiedEditedShow}
                      confirmDeleteShow={confirmDeleteShow} uploadEpisodeAudio={uploadEpisodeAudio}
            confirmDeleteEpisode={confirmDeleteEpisode} modifyShowVisibility={flipShowVisibility}/>
        </div>)
    }
    return (
        <div className="action-widget column-display">
            <div className="action-header">
                <h3>Shows</h3>
                <p>Click a show listing to edit</p>
                <button onClick={showCreateShowScreen}>Create Show</button>
            </div>
            <div className="showList"> {showsOwned.map((showObject, index) => (
                <EditShowCard key={showObject.showId} show={showObject} editShowCallback={initEditShowPanel}/>
            ))}
            </div>
        </div>)
}

export default ShowListModal;