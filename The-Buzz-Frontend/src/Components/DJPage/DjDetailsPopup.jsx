import "../../pages/css/DjDetailsPopup.css"
import {useContext, useEffect, useState} from "react";
import {useContent} from "../../Contexts/ContentContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";
import {getDayOfWeek} from "../DaysOfWeek.js";
import CreateComment from "../Comments/CreateComment.jsx";
import Comment from "../Comments/Comment.jsx";
import ReportButton from "../ReportButton.jsx";

function DjDetailsPopup({ dj, likeDetails, closeDetails }) {
    const { getDjProfilesByDjId, getCommentsByPostIdAndContentType,
        postComment, isAudioBarExpanded, toggleLikedShow, deleteComment } = useContent()
    const [isLoading, setIsLoading] = useState(true)
    const [owner, setOwner] = useState(null)
    const [comments, setComments] = useState(null)
    const [liked, setLiked] = useState(likeDetails.liked);
    const [likeCount, setLikeCount] = useState(likeDetails.likeCount);

    console.log(dj)

    const getPopupContent = async () => {
        let result = await getDjProfilesByDjId(dj.djId);

        if(result.success) {
            setOwner(result.data);
            let commentResult = await getCommentsByPostIdAndContentType(dj.djId, "dj-profile");

            if(commentResult.success) {
                setComments(commentResult.data);
            }
            setIsLoading(false)
        } else {
            setIsLoading(true)
        }
    }

    const likeOrUnlikeShow = async (event) => {
        event.stopPropagation()
        let result = await toggleLikedShow(dj.djId, !liked)

        if(result.success) {
            setLiked(!liked);
            updateLikeCounter(!liked);
        }
    }

    const updateLikeCounter = (liked) => {
        if(liked) {
            setLikeCount(likeCount + 1)
        } else {
            setLikeCount(likeCount - 1)
        }
    }

    const uploadComment = async (commentText) => {
        let result = await postComment(commentText, dj.djId, "dj-profile")

        if(result.success) {
            updateComments()
        }
        return result
    }

    const startDeleteComment = async (commentId) => {
        let result = await deleteComment(commentId);

        if(result.success) {
            updateComments()
        }
    }

    const updateComments = async () => {
        let commentResult = await getCommentsByPostIdAndContentType(dj.djId, "dj-profile");

        if(commentResult.success) {
            setComments(commentResult.data);
        }
    }

    const favoriteDj = () => {

    }

    useEffect(() => {
        let contentTimeout = setTimeout(() => {
            getPopupContent()
        })

        return () => {
            clearTimeout(contentTimeout)
        }
    }, [])

    if(isLoading) {
        return (<div className={"dj-details-popup " + (isAudioBarExpanded ? "shrunk" : "")}><LoadingCircle /></div>)
    }

    console.log(dj)
    return (
        <div className={"dj-details-popup " + (isAudioBarExpanded ? "shrunk" : "")}>
            <div className="action-bar">
                <button onClick={closeDetails}>Back</button>
            </div>
            <div className="dj-details-container">
                <div className="dj-details-content-container">
                    <div className="dj-details-header">
                        <div className="dj-photo popup">
                            {dj.djPfpLocation !== "/" ? (
                                <img src={"http://localhost:8080/api/v1/content/dj/load-profile-picture?djId=" + dj.djId + "&time=" + new Date().getTime()} alt={dj.djName} />
                            ) : (
                                <span>WSBU</span>
                            )}
                        </div>
                        <div className="dj-details-text-header">
                            <h1>
                                {dj.djName}
                            </h1>
                            <ReportButton content={dj} isVisible={true} />
                        </div>
                    </div>
                    <div className="dj-details-time-details">
                        <h3>Genre: {dj.genre}</h3>
                    </div>
                    <div className="shows-owned">
                        <h3>Shows:</h3>
                        <div className="shows-owned-list">
                            {(dj.showName.length > 0) ? (null) : <p className="dj-label">This DJ does not have any shows yet</p>}
                            {dj.showName.map((showName, index) => (
                                <h5>{showName}</h5>
                            ))}
                        </div>
                    </div>

                    <div className="dj-details-actions">
                        {/*{!dj.isLiveAudio && <button onClick={likeOrUnlikeShow}>{liked ? likeCount + " Unlike show" : likeCount + " Like show"}</button>}*/}
                        {<button onClick={favoriteDj}>Favorite DJ</button>}

                    </div>
                </div>
                <div className="dj-comment-container">
                    <h3>Comments:</h3>
                    <div className="comments-list">
                        {(comments.length > 0) ? (null) : <p className="dj-label">No comments have been posted yet</p>}
                        {comments.map((comment, index) => (
                            <Comment comment={comment} key={index} deleteComment={startDeleteComment} />
                        ))}
                    </div>
                    <CreateComment uploadComment={uploadComment}/>
                </div>
            </div>
        </div>
    )
}

export default DjDetailsPopup;