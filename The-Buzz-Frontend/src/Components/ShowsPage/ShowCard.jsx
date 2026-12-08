// Reusable component for displaying individual shows
import {getDayOfWeek} from "../DaysOfWeek.js";
import {useContent} from "../../Contexts/ContentContext.jsx";
import ReportContent from "../ReportContent.jsx";
import ReportButton from "../ReportButton.jsx";
import {useEffect, useState} from "react";
import {useUserAuth} from "../../Contexts/UserContext.jsx";

function ShowCard({ show, live = false, showReportButton = true, likes = [] }) {
    const {fetchShowAudio, toggleLikedShow} = useContent();
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const {userId} = useUserAuth()

    const convertTimeToAMPM = (time) => {
        let date = new Date();
        date.setHours(time.split(":")[0], show.startTime.split(":")[1], 0)

        return date.toLocaleTimeString(undefined, {
            hour12: true,
            minute: '2-digit',
            hour: '2-digit'
        });
    }

    const likeOrUnlikeShow = async () => {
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

    const setShowToPlay = () => {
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

    useEffect(() => {
        getLikeCount()
    }, [])

    return (
        <article className="show-card">
            {showReportButton && <ReportButton isVisible={showReportButton} content={show}/>}

            {/* Show image */}
            <div className="show-photo">
                {show.image ? (
                    <img src={show.image} alt={show.name} />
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

                <p className="show-host">
                    Hosted by: {show.host}
                </p>

                <p className="show-schedule">
                    {/*Starts at:  {convertTimeToAMPM(show.startTime)}*/}
                </p>

                <p className="show-schedule">
                    {/*Ends at:  {convertTimeToAMPM(show.endTime)}*/}
                </p>

                <p className="show-schedule">
                    {/*Plays on:  {getDayOfWeek(show.showWeekDay)}*/}
                </p>

                <p className="show-description">
                    {show.description}
                </p>
                {!show.isLiveAudio && <button onClick={likeOrUnlikeShow}>{liked ? likeCount + " Unlike show" : likeCount + " Like show"}</button>}

            </div>

            {(show.hasEpisodeAudio) && <button onClick={setShowToPlay}>Play Most Recent Episode</button>}
            {(show.isLiveAudio) && <button onClick={setShowToPlay}>Play Live Stream</button>}

        </article>
    );
}

export default ShowCard;