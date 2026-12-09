import {useRef, useState} from "react";
import "../../pages/css/Comments.css"
import {useUserAuth} from "../../Contexts/UserContext.jsx";

function CreateComment({uploadComment}) {
    const textAreaRef = useRef(null)
    const [uploadingComment, setUploadingComment] = useState(false)
    const {userId} = useUserAuth()

    const postComment = async () => {
        setUploadingComment(true)
        let result = await uploadComment(textAreaRef.current.value)

        if(result.success) {
            textAreaRef.current.value = "";
        }
        setUploadingComment(false)
    }

    const cancelComment = () => {
        textAreaRef.current.value = '';
    }

    if((userId === undefined || userId === null)) {
        return (<div className="create-comment-container"><p>Only logged in users can leave comments.</p></div>)
    }

    return (<div className="create-comment-container">
        <label htmlFor="create-comment-textarea" className="form-label">Post a comment:</label>
        <textarea className="create-comment-textarea" id="create-comment-textarea" ref={textAreaRef} maxLength={999}></textarea>
        <div className="create-comment-options">
            <button onClick={cancelComment}>Clear comment</button>
            <button onClick={postComment} disabled={uploadingComment}>Post comment</button>
        </div>
    </div>)
}

export default CreateComment;