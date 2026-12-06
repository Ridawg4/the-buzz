import {useEffect, useRef, useState} from "react";
import playIcon from "../assets/playIcon.svg";
import pauseIcon from "../assets/pauseIcon.svg";
import downArrowIcon from "../assets/downArrowIcon.svg";
import upArrowIcon from "../assets/upArrowIcon.svg";
import "../pages/css/audio-player.css";
import {useContent} from "../Contexts/ContentContext.jsx";
import LoadingCircle from "./LoadingCircle.jsx";
import Hls from "hls.js";

function AudioPlayer() {
    const [isPlaying, setIsPlaying] = useState(false);
    const [playButtonIcon, setPlayButtonIcon] = useState(playIcon);
    const { urlToPlay, changeUrlToPlay } = useContent()
    const [isExpanded, setIsExpanded] = useState(true);
    const audioBarRef = useRef(null);
    const scrubbableProgressInput = useRef(null);
    const [audioLength, setAudioLength] = useState(-1);
    const [audioCurrTime, setAudioCurrTime] = useState(-2);
    const scrubbingAudioRef = useRef(false);
    const [isLoading, setIsLoading] = useState(true);

    const playAudio = () => {
        let audioBlock = audioBarRef.current;
        setPlayButtonIcon(pauseIcon)
        audioBlock.play()
        setIsPlaying(true)
    }

    const pauseAudio = () => {
        let audioBlock = audioBarRef.current;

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
        if (audioBarRef.current.canPlayType('application/vnd.apple.mpegurl')) {
            audioBarRef.current.src = urlToPlay;
        }
        if (Hls.isSupported()) {
            let hls = new Hls();
            hls.loadSource(urlToPlay);
            hls.attachMedia(audioBarRef.current);
            hls.on(Hls.Events.MANIFEST_PARSED, function() {
                setAudioCurrTime(0);
                pauseAudio();
            });
        }
    }, [urlToPlay])

    const scrubAudio = (event) => {
        // event.preventDefault()
        setAudioCurrTime(scrubbableProgressInput.current.value)
        scrubbingAudioRef.current = false;
        audioBarRef.current.currentTime = scrubbableProgressInput.current.value
    }

    const scrubbingDown = () => {
        scrubbingAudioRef.current = true;
    }

    const isStreamLive = () => {
        if(isExpanded) {
            if(urlToPlay === "http://localhost:8080/api/v1/content/audio/live") {
                return (<><h3>Live Audio</h3>
                    <p>The current stream live</p></>)
            } else {
                return (<>
                    <h3>Temp to fill with show name</h3>
                    <p>Temp to fill with show desc</p>
                    <div className="audio-progress-container">

                        <input id="audio-player-audio-progress" ref={scrubbableProgressInput}
                               type="range" onMouseUp={scrubAudio} max={audioLength}
                               minLength={0} defaultValue={(audioCurrTime > 0) ? audioCurrTime : 0} onMouseDown={scrubbingDown}></input>

                    <div className="audio-timestamps">
                    <span id="audio-curr-time">{audioCurrTime}</span>
                    <span id="audio-length">{audioLength}</span>
                </div>

            </div></>)
            }
        } else {
            if(urlToPlay === "http://localhost:8080/api/v1/content/audio/live") {
                return (<><h3>Live Audio</h3></>)
            } else {
                return (<>
                <h3>Temp to fill with show name</h3>
                <div className="audio-progress-container-shrunk">

                    <input id="audio-player-audio-progress" ref={scrubbableProgressInput}
                           type="range" onMouseUp={scrubAudio} max={audioLength}
                           minLength={0} defaultValue={(audioCurrTime > 0) ? audioCurrTime : 0} onMouseDown={scrubbingDown}></input>

                    <div className="audio-timestamps">
                        <span id="audio-curr-time">{audioCurrTime}</span>
                        <span id="audio-length">{audioLength}</span>
                    </div>

                </div></>)
            }
        }
    }

    const updateTime = (event) => {
        if(!(urlToPlay === "http://localhost:8080/api/v1/content/audio/live")) {
            setAudioCurrTime(Math.trunc(audioBarRef.current.currentTime))
            if(!scrubbingAudioRef.current) {
                scrubbableProgressInput.current.value = audioCurrTime
            }
        }
    }

    const getEpisodeDetails = () => {
        if(isExpanded) {
            if(isLoading) {
                return (<div className="episode-details"><LoadingCircle /></div>)
            }
            return (<div className="episode-details">
                {isStreamLive()}
            </div>)
        } else {
            if(isLoading) {
                return (<div className="episode-details-shrunk"><LoadingCircle /></div>)
            }
            return (<div className="episode-details-shrunk">
                {isStreamLive()}
            </div>)
        }
    }

    const loadAudio = (event) => {
        let audioBlock = audioBarRef.current;
        setAudioLength(audioBlock.duration);
        setIsLoading(false);
    }

    const showHideAudioControls = () => {
        let audioControlBar = document.getElementById("audio-player-div");

        setIsExpanded(!isExpanded)
    }

    const audioPlayerComponent = () => {
        return (<audio crossOrigin="anonymous" onCanPlay={loadAudio} onPlay={playAudio} onPause={pauseAudio} ref={audioBarRef} id="audio-player" onTimeUpdate={updateTime} src={urlToPlay} controls={false}></audio>)
    }


    if (isExpanded) {
        return (
            <div id="audio-player-div-expanded">
                {audioPlayerComponent()}
                <button disabled={isLoading} className="audio-player-play-button" onClick={togglePlay}>
                    <img src={playButtonIcon} alt="Play/Pause Audio" />
                </button>
                <button onClick={changeUrlToPlay} className="audio-player-play-button">play recorded audio test</button>
                {getEpisodeDetails()}
                <button className="audio-player-hide-button" onClick={showHideAudioControls}>
                    <img src={downArrowIcon} alt="Show/Hide Audio Bar" />
                </button>

            </div>)
    } else {
        return (
            <div id="audio-player-div-shrunk">
                {audioPlayerComponent()}
                <button disabled={isLoading} className="audio-player-play-button-shrunk" onClick={togglePlay}>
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