import Navbar from "../../Components/Navigation/Navbar.jsx";
import {useModeration} from "../../Contexts/ModerationContext.jsx";
import {useEffect, useRef, useState} from "react";
import LoadingCircle from "../../Components/LoadingCircle.jsx";
import uploadIcon from "../../assets/uploadIcon.svg";
import {useMessage} from "../../Contexts/MessageContext.jsx";
import {useUserAuth} from "../../Contexts/UserContext.jsx";

function ModerationUploadLiveStreamAudio() {
    const { uploadLiveStreamAudio } = useModeration();
    const {checkUserPermission} = useUserAuth()
    const [isPermitted, setIsPermitted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const audioUploadRef = useRef(null);
    const [audioIsUploading, setAudioIsUploading] = useState(false);
    const [currentlyPresentFile, setCurrentlyPresentFile] = useState(false);
    const {setMessage} = useMessage()
    const {isModerator} = useUserAuth()

    const showContent = () => {
        if(!isModerator) {
            return (<><div className="centerdiv"><p>You are not authorized to access this resource</p></div></>);
        }
        if(isLoading) {
            return (<div className="centerdiv"><LoadingCircle /></div>)
        }
        if(!isPermitted) {
            return (<div className="centerdiv"><h1>You are not permitted to access this resource</h1></div>)
        } else {
            return (<div className="centerdiv">
                    <h1>Warning!</h1>
                <h2>This uploads segments directly to the live stream. Be aware of the segments uploaded</h2>

                <div className="show-form-audio-upload">
                        <img src={uploadIcon} />
                        <input disabled={audioIsUploading} type="file" id="upload-audio-div" onChange={changeFileNameShown} ref={audioUploadRef}/>
                </div>
                <h3>File Name Waiting To Upload: {currentlyPresentFile}</h3>
                <button disabled={audioIsUploading} onClick={startUploadLiveSegments}>Upload Audio</button>
            </div>)
        }
    }

    const changeFileNameShown = () => {
        setCurrentlyPresentFile(audioUploadRef.current.files[0].name)
    }

    const startUploadLiveSegments = async () => {
        setAudioIsUploading(true)

        if(audioUploadRef.current.files.length === 0) {
            setMessage("No file is prepared to be uploaded")
        } else if(audioUploadRef.current.files.length > 1) {
            setMessage("You can only upload one file, which is split into segments by the server")
        } else {
            let form = new FormData();
            form.append("file", audioUploadRef.current.files[0]);

            let result = await uploadLiveStreamAudio(form)

            if (result.success) {
                setMessage("Live stream segment added!", "success")
            }
        }
            setCurrentlyPresentFile(null);
        audioUploadRef.current.value = null;
            setAudioIsUploading(false)
    }

    const doPermissionCheck = async () => {
        let result = await checkUserPermission("CAN_UPLOAD_LIVE_STREAM_SEGMENTS")

        if(result.success) {
            setIsPermitted(true)
        } else {
            setIsPermitted(true)
        }
        setIsLoading(false)
    }

    useEffect(() => {
        doPermissionCheck()
    }, []);

    return (<>
        <Navbar />
        {showContent()}
        </>
    )
}

export default ModerationUploadLiveStreamAudio;