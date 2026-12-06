import React, {useState} from "react";
import {useNavigate} from "react-router-dom";
import {useMessage} from "../../Contexts/MessageContext.jsx";

function AccountDetailsInputBox({ djId = null, inputId, labelName, defaultText, canEdit = true, type = "text", sendChangesToParent = null, children }) {
    const [isModifyValue, setModifyValue] = useState(false);
    const [lastValue, setLastValue] = useState('');
    const {setMessage} = useMessage()

    const enableModifying = () => {
        if (canEdit) {
            if (!isModifyValue) {
                setModifyValue(!isModifyValue);
                setLastValue(document.getElementById(inputId).value);
                document.getElementById(inputId).disabled = isModifyValue;
                document.getElementById(inputId + "-action-modals").style.display = "flex";
                document.getElementById(inputId + "-edit-button").style.visibility = "hidden";
            }
        }
    }

    const hideEditButtonIfNotEditable = () => {
        if(!canEdit) {
            document.getElementById(inputId + "-edit-button").style.visibility = "hidden";
        }
    }

    const cancelEdits = () => {
        setModifyValue(false);
        document.getElementById(inputId).value = lastValue
        document.getElementById(inputId).disabled = isModifyValue;
        document.getElementById(inputId + "-action-modals").style.display = "none";
        document.getElementById(inputId + "-edit-button").style.visibility = "visible";
    }

    const saveEdits = () => {
        let formData = new FormData();
        formData.append("djName", document.getElementById("djProfileEditName").value);
        formData.append("genre", document.getElementById("djProfileEditGenre").value);

            if(sendChangesToParent == null) {
                formData.append("djId", djId);
                fetch("http://localhost:8080/api/v1/dj/edit-dj-profile", {
                    method: "POST",
                    credentials: "include",
                    body: formData
                }).then(res => {
                    if (res.status === 403) {
                        setMessage("You cannot modify that content", "error")
                    }
                    if (res.status === 400) {
                        res.text().then(text => {
                            setMessage(text, "error")
                        })
                    }
                })
            } else {
                formData.append("djId", djId);
                sendChangesToParent(formData, "text");
            }
        setModifyValue(false);
        setLastValue(document.getElementById(inputId).value);
        document.getElementById(inputId).disabled = isModifyValue;
        document.getElementById(inputId + "-action-modals").style.display = "none";
        document.getElementById(inputId + "-edit-button").style.visibility = "visible";
    }

    React.useEffect(() => hideEditButtonIfNotEditable())
    return (
        <div className="accountDetailsInputBox">
            <label>{labelName}</label>
            <div className="accountDetailsInputBox-input">
            <input disabled id={inputId} defaultValue={defaultText} type={type}>
                {children}
            </input>
                <button id={inputId + "-edit-button"} onClick={enableModifying}>Edit</button>
            </div>
            <div id={inputId + "-action-modals"} className={"action-modals"}>
                <button onClick={cancelEdits}>Cancel</button>
                <button onClick={saveEdits}>Save</button>
            </div>
        </div>
    )
}
export default AccountDetailsInputBox;