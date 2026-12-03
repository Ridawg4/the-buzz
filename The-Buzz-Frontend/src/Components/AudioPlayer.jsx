import {useEffect, useRef, useState} from "react";
import playIcon from "../assets/playIcon.svg";
import pauseIcon from "../assets/pauseIcon.svg";
import downArrowIcon from "../assets/downArrowIcon.svg";
import upArrowIcon from "../assets/upArrowIcon.svg";
import "../pages/css/audio-player.css";
import {useContent} from "../Contexts/ContentContext.jsx";

function AudioPlayer() {
    const [isPlaying, setIsPlaying] = useState(false);
    const [playButtonIcon, setPlayButtonIcon] = useState(playIcon);
    const { urlToPlay } = useContent()
    const [isExpanded, setIsExpanded] = useState(true);
    const audioBarRef = useRef(null);
    const previousTimeStamp = useRef(-1);

    const playAudio = () => {
        let audioBlock = document.getElementById("audio-player");

        setPlayButtonIcon(pauseIcon)
        audioBlock.play()
        setIsPlaying(true)
    }

    const pauseAudio = () => {
        let audioBlock = document.getElementById("audio-player");

        setPlayButtonIcon(playIcon)
        audioBlock.pause()
        setIsPlaying(false)
    }

    const togglePlay = () => {
        if(isPlaying){
            pauseAudio()
        } else {
            playAudio()
        }
    }

    useEffect(() => {

    })

    const isStreamLive = () => {
        if(isExpanded) {
            if(urlToPlay === "http://localhost:8080/api/v1/content/audio/live") {
                return null
            } else {
                return (<div className="audio-progress-container">

                    <progress className="audio-progress"
                              value={audioBarRef.current}
                              max="100"
                              aria-label="Playback progress">
                    </progress>

                    <div className="audio-timestamps">
                        <span id="audio-curr-time">100</span>
                        <span id="audio-length">{5}</span>
                    </div>

                </div>)
            }
        } else {
            if(urlToPlay === "http://localhost:8080/api/v1/content/audio/live") {
                return null
            } else {
                return (<div className="audio-progress-container-shrunk">

                    <progress className="audio-progress"
                              value={audioBarRef.current}
                              max="100"
                              aria-label="Playback progress">
                    </progress>

                    <div className="audio-timestamps">
                        <span id="audio-curr-time">100</span>
                        <span id="audio-length">{5}</span>
                    </div>

                </div>)
            }
        }
    }

    const updateTime = (event) => {
        console.log("updateTime", event.timeStamp)
        // let audioTime = document.getElementById("audio-curr-time")

        // audioTime.innerText = audioBarRef.current.currentTime
    }

    const getEpisodeDetails = () => {
        if(isExpanded) {
            return (<div className="episode-details">
                <h3>Live Audio</h3>
                <p>The current stream live</p>
                {isStreamLive()}
            </div>)
        } else {
            return (<div className="episode-details-shrunk">
                <h3>Live Audio</h3>
                <p>The current stream live</p>
                {isStreamLive()}
            </div>)
        }
    }

    const showHideAudioControls = () => {
        let audioControlBar = document.getElementById("audio-player-div");

        setIsExpanded(!isExpanded)
    }

    const audioPlayerComponent = () => {
        return (<audio onPlay={playAudio} onPause={pauseAudio} ref={audioBarRef} id="audio-player" onTimeUpdate={updateTime} src={urlToPlay} controls={false}></audio>)
    }


    if (isExpanded) {
        return (
            <div id="audio-player-div-expanded">
                {audioPlayerComponent()}
                <button className="audio-player-play-button" onClick={togglePlay}>
                    <img src={playButtonIcon} alt="Play/Pause Audio" />
                </button>
                {getEpisodeDetails()}
                <button className="audio-player-hide-button" onClick={showHideAudioControls}>
                    <img src={downArrowIcon} alt="Show/Hide Audio Bar" />
                </button>

            </div>)
    } else {
        return (
            <div id="audio-player-div-shrunk">
                {audioPlayerComponent()}
                <button className="audio-player-play-button-shrunk" onClick={togglePlay}>
                    <img src={playButtonIcon} alt="Play/Pause Audio" />
                </button>
                {getEpisodeDetails()}
                <button className="audio-player-hide-button-shrunk" onClick={showHideAudioControls}>
                    <img src={upArrowIcon} alt="Show/Hide Audio Bar" />
                </button>
            </div>)
    }
}

export default AudioPlayer;