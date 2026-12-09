// Reusable component for displaying individual shows
import {getDayOfWeek} from "../DaysOfWeek.js";
import {useContent} from "../../Contexts/ContentContext.jsx";
import ReportContent from "../ReportContent.jsx";
import ReportButton from "../ReportButton.jsx";
import {useEffect, useState} from "react";
import {useUserAuth} from "../../Contexts/UserContext.jsx";

function ShowCard({ show, live = false, showReportButton = true, likes = [], showPopupCallback}) {
    const {fetchShowAudio, toggleLikedShow} = useContent();
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const {userId} = useUserAuth()

    const convertTimeToAMPM = (time) => {
        let date = new Date();
        date.setHours(time.split(":")[0], time.split(":")[1], 0)

        return date.toLocaleTimeString(undefined, {
            hour12: true,
            minute: '2-digit',
            hour: '2-digit'
        });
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

    const setShowToPlay = (event) => {
        event.stopPropagation()
        fetchShowAudio(show)
    }

    const getLikeCount = () => {
        let count = 0;

        likes.filter((item) => {
            if(item.showId === show.showId) {
                count = count + 1;
                if((userId !== null && userId !== undefined) && item.userId === userId) {
                    setLiked(true)
                }
            }
        })

        setLikeCount(count);
    }

    const openShowDetails = () => {
        showPopupCallback(show, likeCount, liked)
    }

    useEffect(() => {
        getLikeCount()
    }, [])

    return (
        <div className="show-card" onClick={openShowDetails}>
            {showReportButton && <ReportButton isVisible={showReportButton} content={show}/>}

            {/* Show image */}
            <div className="show-photo">
                {show.image ? (
                    <img src={show.image} alt={show.title} />
                ) : (
                    <span>WSBU</span>
                )}
            </div>

            {/* Show information */}
            <div className="show-info">

                {live && (
                    <span className="live-badge">
                        ● LIVE NOW
                    </span>
                )}

                <h3>{show.title}</h3>

                <p className="show-schedule">
                    Plays on:  {getDayOfWeek(show.showDate)}
                </p>

                <p className="show-schedule">
                    Starts at:  {convertTimeToAMPM(show.startTime)}
                </p>

                <p className="show-schedule">
                    Ends at:  {convertTimeToAMPM(show.endTime)}
                </p>

                <p className="show-description">
                    {show.description}
                </p>
                {!show.isLiveAudio && <button onClick={likeOrUnlikeShow}>{liked ? likeCount + " Unlike show" : likeCount + " Like show"}</button>}
                {(show.hasEpisodeAudio) && <button onClick={setShowToPlay}>Play Most Recent Episode</button>}
                {(show.isLiveAudio) && <button onClick={setShowToPlay}>Play Live Stream</button>}

            </div>

        </div>
    );
}

export default ShowCard;