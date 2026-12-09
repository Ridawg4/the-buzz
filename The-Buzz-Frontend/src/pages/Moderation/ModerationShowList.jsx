import {useModeration} from "../../Contexts/ModerationContext.jsx";
import {useEffect, useState} from "react";
import LoadingCircle from "../../Components/LoadingCircle.jsx";
import EditShowCard from "../../Components/ShowsPage/EditShowCard.jsx";
import Navbar from "../../Components/Navigation/Navbar.jsx";
import "../css/ModerationShowList.css"
import EditShow from "../../Components/DjAdminPage/EditShow.jsx";
import {useDjActions} from "../../Contexts/DjActionsContext.jsx";
import CreateShow from "../../Components/DjAdminPage/CreateShow.jsx";
import {useUserAuth} from "../../Contexts/UserContext.jsx";

function ModerationShowList() {
    const {showData, isLoadingShowData, getAllShows, createShow, editShow, deleteShow, uploadEpisodeAudio, deleteShowAudio, modifyShowVisibility, changeShowsOwnedVisibility} = useModeration();
    const [creatingShow, setCreatingShow] = useState(false)
    const [editingShow, setEditingShow] = useState(false)
    const [editedShowObject, setEditedShowObject] = useState({})
    const [modifiedEditedShow, setModifiedEditedShow] = useState({})
    const {isModerator} = useUserAuth()

    const initEditShowPanel = (show) => {
        setEditedShowObject(show)
        setModifiedEditedShow(show)

        setEditingShow(true)
    }

    const createShowListing = async (show) => {
        let result = await createShow(show);
        setCreatingShow(false)

        if(result.success) {
            getAllShows(true)
        }
    }

    const showCreateShowScreen = () => {
        setCreatingShow(true)
    }

    const closeEditing = () => {
        getAllShows(true)
        setEditedShowObject({})
        setEditingShow(false)
    }

    const saveChanges = async () => {
        let result = await editShow(modifiedEditedShow)

        if(result.success) {
            closeEditing()
        }
    }

    const confirmDeleteShow = async (show) => {
        let result = await deleteShow(show)

        if(result.success) {
            closeEditing()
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

        if(result.success) {

        }
    }

    const getPageContent = () => {
        if(!isModerator) {
            return (<><div className="centerdiv"><p>You are not authorized to access this resource</p></div></>);
        }
        if(isLoadingShowData) {
            return (<><div className="centerdiv"><LoadingCircle /></div></>);
        }
        if(creatingShow) {
            return (<div className="action-widget center-children-vertical"><CreateShow createShow={createShowListing} hasAtLeastOneShow={true} haveAnotherOwnerBesideCreator={true} closeModal={setCreatingShow} /></div>);
        }
        if(editingShow) {
            return (<><div className="action-header editing">
                <button onClick={closeEditing}>Back</button>
                <h3>Editing: {editedShowObject.title}</h3>
                <button onClick={saveChanges}>Save Changes</button>
            </div>
                <EditShow show={editedShowObject} setModifiedEditedShow={setModifiedEditedShow}
                          confirmDeleteShow={confirmDeleteShow} uploadEpisodeAudio={uploadEpisodeAudio}
                          confirmDeleteEpisode={confirmDeleteEpisode} modifyShowVisibility={flipShowVisibility}/>
            </>)
        }
        return (<>
                <div className="action-header">
                    <h3>Shows</h3>
                    <p>Click a show listing to edit</p>
                    <button onClick={showCreateShowScreen}>Create Show</button>
                </div>
            <div className="show-list-modal">
                <div id="show-list" className="show-list column-display">
                    {showData.map((showObject, index) => (
                        <EditShowCard key={showObject.showId} show={showObject} editShowCallback={initEditShowPanel}/>
                    ))}
                </div>
            </div></>)
    }

    return (<>
        <Navbar />
        {getPageContent()}
    </>)
}

export default ModerationShowList;