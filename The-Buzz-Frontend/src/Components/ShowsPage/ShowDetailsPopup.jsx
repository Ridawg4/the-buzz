import "../../pages/css/ShowDetailsPopup.css"
import {useContext, useEffect, useState} from "react";
import {useContent} from "../../Contexts/ContentContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";
import {getDayOfWeek} from "../DaysOfWeek.js";
import CreateComment from "../Comments/CreateComment.jsx";
import Comment from "../Comments/Comment.jsx";

function ShowDetailsPopup({ show, likeDetails, closeDetails }) {
    const { getDjProfilesByDjId, getCommentsByPostIdAndContentType,
        postComment, isAudioBarExpanded, fetchShowAudio, toggleLikedShow, deleteComment } = useContent()
    const [isLoading, setIsLoading] = useState(true)
    const [owner, setOwner] = useState(null)
    const [comments, setComments] = useState(null)
    const [liked, setLiked] = useState(likeDetails.liked);
    const [likeCount, setLikeCount] = useState(likeDetails.likeCount);

    const getPopupContent = async () => {
        let result = await getDjProfilesByDjId(show.djId);

        if(result.success) {
            setOwner(result.data);
            console.log(result.data);
            let commentResult = await getCommentsByPostIdAndContentType(show.showId, "show");

            if(commentResult.success) {
                setComments(commentResult.data);
                console.log(commentResult.data);
            }
            setIsLoading(false)
        } else {
            setIsLoading(true)
        }
    }

    const convertTimeToAMPM = (time) => {
        let date = new Date();
        date.setHours(time.split(":")[0], time.split(":")[1], 0)

        return date.toLocaleTimeString(undefined, {
            hour12: true,
            minute: '2-digit',
            hour: '2-digit'
        });
    }

    const setShowToPlay = (event) => {
        event.stopPropagation()
        fetchShowAudio(show)
    }

    const likeOrUnlikeShow = async (event) => {
        event.stopPropagation()
        let result = await toggleLikedShow(show.showId, !liked)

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
        let result = await postComment(commentText, show.showId, "show")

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
        let commentResult = await getCommentsByPostIdAndContentType(show.showId, "show");

        if(commentResult.success) {
            setComments(commentResult.data);
        }
    }

    const favoriteShow = () => {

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
        return (<div className={"show-details-popup " + (isAudioBarExpanded ? "shrunk" : "")}><LoadingCircle /></div>)
    }
    return (
        <div className={"show-details-popup " + (isAudioBarExpanded ? "shrunk" : "")}>
            <div className="action-bar">
                <button onClick={closeDetails}>Back</button>
            </div>
            <div className="show-details-container">
                <div className="show-details-content-container">
                    <div className="show-details-header">
                        <div className="show-photo popup">
                            {show.image ? (
                                <img src={show.image} alt={show.title} />
                            ) : (
                                <span>WSBU</span>
                            )}
                        </div>
                        <div className="show-details-text-header">
                            <h1>
                                {show.title}
                            </h1>
                            <h3>
                                {show.description}
                            </h3>
                            <p>Hosted By: {owner.djName}</p>
                        </div>
                    </div>
                    <h3>Hosted on: {getDayOfWeek(show.showDate)}s</h3>
                    <div className="show-details-time-details">
                        <h3>Starts at: {convertTimeToAMPM(show.startTime)}</h3>
                        <h3>Ends at: {convertTimeToAMPM(show.endTime)}</h3>
                    </div>

                    <div className="show-details-actions">
                        {!show.isLiveAudio && <button onClick={likeOrUnlikeShow}>{liked ? likeCount + " Unlike show" : likeCount + " Like show"}</button>}

                        {(show.hasEpisodeAudio) && <button onClick={setShowToPlay}>Play Most Recent Episode</button>}
                        {(show.isLiveAudio) && <button onClick={setShowToPlay}>Play Live Stream</button>}
                        {(!show.isLiveAudio) && <button onClick={favoriteShow}>Favorite Show</button>}
                    </div>
                </div>
                <div className="show-comment-container">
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

export default ShowDetailsPopup;