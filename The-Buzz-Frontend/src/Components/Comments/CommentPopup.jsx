import "../../pages/css/Comments.css"
import ModerationAccountInfoPopup from "../AccountPage/ModerationAccountInfoPopup.jsx";
import {useEffect, useState} from "react";
import {useModeration} from "../../Contexts/ModerationContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";
import deleteIcon from "../../assets/deleteIcon.svg";

function CommentPopup({commentId, reloadCommentList}) {
    const [isLoading, setIsLoading] = useState(true);
    const [comment, setComment] = useState({});
    const { loadCommentById, deleteComment } = useModeration()

    const getCommentDetails = async () => {
        setComment(await loadCommentById(commentId));
        setIsLoading(false);
    }

    const startDeleteComment = async () => {
        let result = await deleteComment(commentId)

        if(result.success) {
            setIsLoading(true)
            setComment("Comment deleted successfully.", "success");
            closePopup();
            reloadCommentList()
        }
    }

    const showDeleteCommentPopup = () => {
        document.getElementById(commentId + "-Comment-Deletion-Confirmation-Popup").style.display = "grid";
    }

    const closePopup = () => {
        document.getElementById(commentId + "-Comment-Deletion-Confirmation-Popup").style.display = "none";
    }

    useEffect(() => {
        getCommentDetails()
    }, [])

    if(isLoading) {
        return (<div><LoadingCircle /></div>)
    }

    return (<>
        <div className="comment-item" onClick={showDeleteCommentPopup}>
            <div className="comment-header">
                <ModerationAccountInfoPopup userId={comment.user_id} forComment={true} />
                <p>{new Date(comment.created_at).toLocaleDateString()}</p>
            </div>
            <div className="comment-text">
                <p>{comment.comment_content}</p>
            </div>
        </div>
        {<div className="deletion-Confirmation-Popup" id={commentId + "-Comment-Deletion-Confirmation-Popup"}>
            <h4>Woah there!</h4>
            <p>This action will permanently delete this comment</p>
            <div className="comment-item">
                <div className="comment-header">
                    <ModerationAccountInfoPopup userId={comment.user_id} forComment={true} />
                    <p>{new Date(comment.created_at).toLocaleDateString()}</p>
                </div>
                <div className="comment-text">
                    <p>{comment.comment_content}</p>
                </div>
            </div>
            <div id="options">
                <button onClick = {closePopup}>Cancel</button>
                <button onClick = {startDeleteComment}>Delete Comment</button>
            </div>
        </div>}
        </>
    )
}

export default CommentPopup;