import React, {useContext} from "react";
import {useNavigate} from "react-router-dom";
import "../../pages/css/Account.css"
import AccountDetailsInputBox from "../AccountPage/AccountDetailsInputBox.jsx";
import AccountDetailsProfilePictureInput from "../AccountPage/AccountDetailsProfilePictureInput.jsx";
import AccountPasswordInputBox from "../AccountPage/AccountPasswordInputBox.jsx";
import LogoutButton from "../LogoutButton.jsx";
import {useMessage} from "../../Contexts/MessageContext.jsx";

function Account( {userId, username, email, joinDate, fullName, userDesc, endEditing} ) {
    const navigate = useNavigate();
    const {setMessage}  = useMessage()

    const verifyAccountDeletion = () => {
        document.getElementById("Account-Deletion-Confirmation-Popup").style.display = "flex";
    }

    const closePopup = () => {
        document.getElementById("Account-Deletion-Confirmation-Popup").style.display = "none";
    }

    const deleteAccount = () => {
        fetch("http://localhost:8080/api/v1/user/delete-account?approved=true", {
            method: "POST",
            credentials: "include"
        }).then(res => {
            if(res.status === 200) {
                setMessage("Successfully deleted account", "success");
            }
            if(res.status === 401) {
                setMessage()
            }
            if(res.status === 400) {
                res.text().then(text => {
                    console.log("Deletion failed: Bad Request | " + text);
                })
            }
            if(res.status === 500) {
                console.log("Deletion failed from server error");
            }
        })
    }

    const cancelChanges = () => {
        endEditing();
    }

    return (
        <div className="centerdiv">
            <div>
                <h3>
                    Account Details For User: {email}
                </h3>
                <button onClick={cancelChanges}>Back</button>
                <AccountDetailsProfilePictureInput userId={userId} id="pfp-location"/>

                <AccountDetailsInputBox userId = {userId} defaultText={username} id="username" labelName = "Username"/>

                <AccountDetailsInputBox userId = {userId} defaultText={email} id="email" labelName = "Email" type="email"/>

                <AccountPasswordInputBox userId = {userId} id="password" labelName = "Change Password" type="password"/>

                <AccountDetailsInputBox userId = {userId} defaultText={joinDate} id="join-date" labelName = "Join Date" canEdit = {false}/>

                <AccountDetailsInputBox userId = {userId} defaultText={fullName} id="full_name" labelName = "Full Name"/>

                <AccountDetailsInputBox userId = {userId} defaultText={userDesc} id="user_desc" labelName = "Description"/>
            </div>
            <div>
                <button onClick={cancelChanges}>Cancel</button>
                <button onClick = {verifyAccountDeletion}>Delete Account</button>
            </div>
            <div className="deletion-Confirmation-Popup" id="Account-Deletion-Confirmation-Popup">
                <h4>Woah there!</h4>
                <p>This action will permanently delete your user account and all settings related to your account</p>
                <div id="options">
                    <button onClick = {closePopup}>Cancel</button>
                    <button onClick = {deleteAccount}>Delete Account</button>
                </div>
            </div>
        </div>
    )
}



export default Account;