import React, {useEffect, useState} from "react";
import {useDjActions} from "../../Contexts/DjActionsContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";
import DjProfilePictureEditBox from "./DjProfilePictureEditBox.jsx";
import DjProfileInputBox from "./DjProfileInputBox.jsx";
import MessagePopup from "../MessagePopup.jsx";
import {useModeration} from "../../Contexts/ModerationContext.jsx";

function ModerationDjModifyProfile({dj, setDjTextForm, setDjPicForm, requestDeleteDjProfile}) {
    const [isLoading, setIsLoading] = useState(false);

    const deleteDjProfile = async () => {
        let form = new FormData();
        form.append("djId", dj.djId);

        requestDeleteDjProfile(form)
    }

    const verifyAccountDeletion = () => {
        document.getElementById("DJ-Deletion-Confirmation-Popup").style.display = "grid";
    }

    const closePopup = () => {
        document.getElementById("DJ-Deletion-Confirmation-Popup").style.display = "none";
    }

    const isReady = () => {
        if(isLoading) {
            return (<div className="action-widget center-children-vertical"><LoadingCircle /></div>);
        } else {
            return (<div className="action-widget">
                <div className="dj-profile-details">
                    <DjProfilePictureEditBox djId={dj.djId} id="dj-profile-picture" sendChangesToParent={setDjPicForm}/>
                    <DjProfileInputBox djId={dj.djId} labelName="DJ Name" defaultText={dj.djName} inputId="djProfileEditName" sendChangesToParent={setDjTextForm} />
                    <DjProfileInputBox djId={dj.djId} labelName="Genre" defaultText={dj.genre} inputId="djProfileEditGenre" sendChangesToParent={setDjTextForm}/>
                    <div className="options">
                        <button className="deleteAccountButton" onClick = {verifyAccountDeletion}>Delete DJ Profile</button>
                    </div>
                </div>
                <div className="deletion-Confirmation-Popup" id="DJ-Deletion-Confirmation-Popup">
                    <h4>Woah there!</h4>
                    <p>This action will permanently delete this DJ profile and all details set</p>
                    <div id="options">
                        <button onClick = {closePopup}>Cancel</button>
                        <button onClick = {deleteDjProfile}>Delete DJ Profile</button>
                    </div>
                </div>
            </div>);
        }
    }

    return (isReady())
}

export default ModerationDjModifyProfile;