import "../../pages/css/Comments.css"
import AccountInfoPopup from "../AccountPage/AccountInfoPopup.jsx";
import ReportButton from "../ReportButton.jsx";
import {useUserAuth} from "../../Contexts/UserContext.jsx";
import deleteIcon from "../../assets/deleteIcon.svg"
import {useContent} from "../../Contexts/ContentContext.jsx";

function Comment({comment, showReportButton = true, deleteComment}) {
    const {userId} = useUserAuth()

    const startDeleteComment = () => {
        let result = deleteComment(comment.comment_id);
    }

    return (
        <div className="comment-item">
            <div className="comment-header">
                <AccountInfoPopup userId={comment.user_id} />
                <p>{new Date(comment.created_at).toLocaleDateString()}</p>
                <div className="comment-header-options">
                    {showReportButton && <ReportButton content={comment} isVisible={true} />}
                    {(showReportButton && comment.user_id === userId) && <button className="delete-comment-button" onClick={startDeleteComment}>
                        <img className="delete-comment-img" src={deleteIcon} />
                    </button>}
                </div>
            </div>
            <div className="comment-text">
                <p>{comment.comment_content}</p>
            </div>
        </div>
    )
}

export default Comment;