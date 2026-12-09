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

    const showContent = () => {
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
                    {audioIsUploading ? <LoadingCircle /> : <>
                        <img src={uploadIcon} />
                        <input type="file" id="upload-audio-div" onChange={changeFileNameShown} ref={audioUploadRef}/>
                    </>}
                </div>
                <h3>File Name Waiting To Upload: {currentlyPresentFile}</h3>
                <button onClick={startUploadLiveSegments}>Upload Audio</button>
            </div>)
        }
    }

    const changeFileNameShown = () => {
        console.log(audioUploadRef.current.files[0])
        setCurrentlyPresentFile(audioUploadRef.current.files[0].name)
    }

    const startUploadLiveSegments = async () => {
        setAudioIsUploading(true)

        let form = new FormData();
        form.append("file", audioUploadRef.current.files[0]);

        let result = await uploadLiveStreamAudio(form)

        if(result.success) {
            setMessage("Live stream segment added!", "success")
        }
        setCurrentlyPresentFile(null);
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