import "../../pages/css/Comments.css"
import ModerationAccountInfoPopup from "../AccountPage/ModerationAccountInfoPopup.jsx";
import {useEffect, useState} from "react";
import {useModeration} from "../../Contexts/ModerationContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";

function Comment({commentId}) {
    const [isLoading, setIsLoading] = useState(true);
    const [comment, setComment] = useState({});
    const { loadCommentById } = useModeration()

    const getCommentDetails = async () => {
        setComment(await loadCommentById(commentId));
        setIsLoading(false);
    }

    useEffect(() => {
        getCommentDetails()
    }, [])

    if(isLoading) {
        return (<div><LoadingCircle /></div>)
    }

    return (
        <div className="comment-item">
            <div className="comment-header">
                <ModerationAccountInfoPopup userId={comment.user_id} forComment={true} />
                <p>{new Date(comment.created_at).toLocaleDateString()}</p>
            </div>
            <div className="comment-text">
                <p>{comment.comment_content}</p>
            </div>
        </div>
    )
}

export default Comment;