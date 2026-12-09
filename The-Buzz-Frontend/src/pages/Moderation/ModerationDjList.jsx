import {useModeration} from "../../Contexts/ModerationContext.jsx";
import {useState} from "react";
import LoadingCircle from "../../Components/LoadingCircle.jsx";
import Navbar from "../../Components/Navigation/Navbar.jsx";
import "../css/ModerationShowList.css"
import EditDJCard from "../../Components/DJPage/EditDJCard.jsx";
import ModerationDjModifyProfile from "../../Components/DjAdminPage/ModerationDjModifyProfile.jsx";
import ModerationDjCreateProfile from "../../Components/DjAdminPage/ModerationDjCreateProfile.jsx";
import {useUserAuth} from "../../Contexts/UserContext.jsx";

function ModerationDjList() {
    const {djData, isLoadingDjData, getAllDjs, editDjProfile, editDjProfilePicture,
        submitCreateDjProfileRequest, deleteDjProfile } = useModeration();
    const [creatingDj, setCreatingDj] = useState(false)
    const [editingDj, setEditingDj] = useState(false)
    const [editedDjObject, setEditedDjObject] = useState({})
    const [djTextForm, setDjTextForm] = useState(null);
    const [djPicForm, setDjPicForm] = useState(null);
    const {isModerator} = useUserAuth()

    const initEditDjPanel = (dj) => {
        setEditedDjObject(dj)

        setEditingDj(true)
    }

    const showCreateDjScreen = () => {
        setCreatingDj(true)
    }

    const closeEditing = () => {
        getAllDjs(true)
        setEditedDjObject({})
        setEditingDj(false)
    }

    const saveChanges = async () => {
        let textResult = null;
        let picResult = null;

        if(djTextForm != null) {
            textResult = await editDjProfile(djTextForm)
        }
        if(djPicForm != null) {
            picResult = await editDjProfilePicture(djPicForm)
        }

        closeEditing()
    }


    const submitCreateRequest = async (form) => {
        let result = await submitCreateDjProfileRequest(form)

        if(result.success) {
            getAllDjs(true)
            setCreatingDj(false)
        }
    }

    const requestDeleteDjProfile = async (form) => {
        let result = await deleteDjProfile(form)

        if(result.success) {
            closeEditing();
        }
    }

    const getPageContent = () => {
        if(!isModerator) {
            return (<><div className="centerdiv"><p>You are not authorized to access this resource</p></div></>);
        }
        if(isLoadingDjData) {
            return (<><div className="centerdiv"><LoadingCircle /></div></>);
        }
        if(creatingDj) {
            return (<div className="action-widget center-children-vertical"><ModerationDjCreateProfile closeModal={setCreatingDj} submitCreateRequest={submitCreateRequest}/></div>);
        }
        if(editingDj) {
            return (<><div className="action-header editing">
                <button onClick={closeEditing}>Back</button>
                <h3>Editing: {editedDjObject.djName}</h3>
                <button onClick={saveChanges}>Save Changes</button>
            </div>
                <ModerationDjModifyProfile dj={editedDjObject} setDjTextForm={setDjTextForm}
                    setDjPicForm={setDjPicForm} requestDeleteDjProfile={requestDeleteDjProfile}/>
            </>)
        }
        return (<>
                <div className="action-header">
                    <h3>DJs</h3>
                    <p>Click a DJ listing to edit</p>
                    <button onClick={showCreateDjScreen}>Create DJ Profile</button>
                </div>
            <div className="show-list-modal">
                <div id="show-list" className="show-list column-display">
                    {djData.map((djObject, index) => (
                        <EditDJCard key={djObject.djId} dj={djObject} showReportButton={false}
                                    editDjCallback={initEditDjPanel}/>
                    ))}
                </div>
            </div></>)
    }

    return (<>
        <Navbar />
        {getPageContent()}
    </>)
}

export default ModerationDjList;