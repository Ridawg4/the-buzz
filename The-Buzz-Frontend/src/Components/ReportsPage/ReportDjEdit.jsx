import React, {useEffect, useState} from "react";
import {useDjActions} from "../../Contexts/DjActionsContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";
import DjProfilePictureEditBox from "../DjAdminPage/DjProfilePictureEditBox.jsx";
import DjProfileInputBox from "../DjAdminPage/DjProfileInputBox.jsx";
import MessagePopup from "../MessagePopup.jsx";

function ReportDjEdit({dj, setDjProfileForm, setDjProfilePicForm}) {

    const verifyAccountDeletion = () => {
        document.getElementById("DJ-Deletion-Confirmation-Popup").style.display = "grid";
    }

    const closePopup = () => {
        document.getElementById("DJ-Deletion-Confirmation-Popup").style.display = "none";
    }

    const isReady = () => {
        return (<div className="action-widget">
            <div className="dj-profile-details">
                <DjProfilePictureEditBox sendChangesToParent={setDjProfilePicForm} djId={dj.djId}
                                         id="dj-profile-picture"/>
                <DjProfileInputBox sendChangesToParent={setDjProfileForm} djId={dj.djId} labelName="DJ Name"
                                   defaultText={dj.djName} inputId="djProfileEditName"/>
                <DjProfileInputBox sendChangesToParent={setDjProfileForm} djId={dj.djId} labelName="Genre"
                                   defaultText={dj.genre} inputId="djProfileEditGenre"/>

            </div>
        </div>);
    }

    return (isReady())
}

export default ReportDjEdit;