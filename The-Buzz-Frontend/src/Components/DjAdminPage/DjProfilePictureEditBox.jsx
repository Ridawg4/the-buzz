import fileUploadIcon from "../../assets/uploadIcon.svg";
import {useNavigate} from "react-router-dom";
import {useMessage} from "../../Contexts/MessageContext.jsx";

function AccountDetailsProfilePictureInput({djId = null, id, sendChangesToParent = null }) {
    const navigate = useNavigate();
    const {setMessage} = useMessage()

    const refreshImage = () => {
        document.getElementById(id).src = "http://localhost:8080/api/v1/content/dj/load-profile-picture?djId=" + djId + "&time=" + Date.now();
    }

    const uploadDjProfilePicture = () => {
        const file = document.getElementById("fileUploadInput").files[0]

        const formData = new FormData();
        formData.append("file", file);

            if(sendChangesToParent == null) {
                fetch("http://localhost:8080/api/v1/dj/modify-profile-picture?time=" + Date.now() + "&djId=" + djId, {
                    method: "POST",
                    credentials: "include",
                    body: formData
                }).then(res => {
                    if (res.status === 201) {
                        console.log("updated");
                        refreshImage();
                    }
                    if(res.status === 403) {
                        setMessage("You are not allowed to do this action", "error");
                    }
                    if(res.status === 400) {
                        res.text().then(text => {
                            setMessage(text, "error");
                        })
                    }
                })
            } else {
                formData.append("djId", djId);
                sendChangesToParent(formData, "image");
            }
    }

    return (
        <div className="dj-profile-picture">
            <img src={"http://localhost:8080/api/v1/content/dj/load-profile-picture?djId=" + djId} id={id} alt="User's profile picture"/>
            <input id="fileUploadInput" type="file" onChange={uploadDjProfilePicture} />
            <div id="image-upload-identifier" onClick={() => {
                document.getElementById("fileUploadInput").click()
            }}>
                <img id="uploadFileIcon" src={fileUploadIcon} onClick={refreshImage} />
            </div>
        </div>
    )
}

export default AccountDetailsProfilePictureInput