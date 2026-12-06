import React, {useEffect, useState} from "react";
import {useDjActions} from "../../Contexts/DjActionsContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";
import DjProfilePictureEditBox from "./DjProfilePictureEditBox.jsx";
import DjProfileInputBox from "./DjProfileInputBox.jsx";
import MessagePopup from "../MessagePopup.jsx";

function DjModifyProfile() {
    const { loadUserDjDetails, deleteDjProfile } = useDjActions()
    const [isLoading, setIsLoading] = useState(true);
    const [receivedDjProfile, setReceivedDjProfile] = useState({});

    const verifyAccountDeletion = () => {
        document.getElementById("DJ-Deletion-Confirmation-Popup").style.display = "grid";
    }

    const closePopup = () => {
        document.getElementById("DJ-Deletion-Confirmation-Popup").style.display = "none";
    }

    useEffect(() => {
        let loadDjProfile = setTimeout(() => {
            let result = loadUserDjDetails()
            result.then((result) => {
                if(result.success) {
                    setIsLoading(false);
                    setReceivedDjProfile(result.djProfile)
                    console.log(result.djProfile)
                }
            })
        }, 10000)

        return () => {
            clearTimeout(loadDjProfile);
        }
    }, [])

    const isReady = () => {
        if(isLoading) {
            return (<div className="action-widget center-children-vertical"><LoadingCircle /></div>);
        } else {
            return (<div className="action-widget">
                <div className="dj-profile-details">
                    <DjProfilePictureEditBox djId={receivedDjProfile.djId} id="dj-profile-picture" />
                    <DjProfileInputBox djId={receivedDjProfile.djId} labelName="DJ Name" defaultText={receivedDjProfile.djName} inputId="djProfileEditName" />
                    <DjProfileInputBox djId={receivedDjProfile.djId} labelName="Genre" defaultText={receivedDjProfile.genre} inputId="djProfileEditGenre" />
                    <div className="options">
                        <button className="deleteAccountButton" onClick = {verifyAccountDeletion}>Delete DJ Profile</button>
                    </div>
                </div>
                <div className="deletion-Confirmation-Popup" id="DJ-Deletion-Confirmation-Popup">
                    <h4>Woah there!</h4>
                    <p>This action will permanently delete your DJ profile and all details set</p>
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

export default DjModifyProfile;