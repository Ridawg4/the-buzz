import {useRef} from "react";
import "../../pages/css/Comments.css"

function CreateComment({uploadComment}) {
    const textAreaRef = useRef(null)

    const postComment = async () => {
        let result = await uploadComment(textAreaRef.current.value)

        if(result.success) {
            textAreaRef.current.value = "";
        }
    }

    const cancelComment = () => {
        textAreaRef.current.value = '';
    }


    return (<div className="create-comment-container">
        <label htmlFor="create-comment-textarea" className="form-label">Post a comment:</label>
        <textarea className="create-comment-textarea" id="create-comment-textarea" ref={textAreaRef} maxLength={999}></textarea>
        <div className="create-comment-options">
            <button onClick={cancelComment}>Clear comment</button>
            <button onClick={postComment}>Post comment</button>
        </div>
    </div>)
}

export default CreateComment;