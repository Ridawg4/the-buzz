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
    const { urlToPlay, playingShow, isAudioBarExpanded, setIsAudioBarExpanded } = useContent()
    const audioBarRef = useRef(null);
    const scrubbableProgressInput = useRef(null);
    const [audioLengthText, setAudioLengthText] = useState("00:00");
    const [audioCurrTimeText, setAudioCurrTimeText] = useState("00:00");
    const [audioLength, setAudioLength] = useState(-2);
    const [audioCurrTime, setAudioCurrTime] = useState(-1);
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

        let audioDateLength = new Date(Math.trunc(audioBarRef.current.currentTime) * 1000)
        if(audioDateLength.getHours() !== 0) {
            setAudioCurrTimeText(audioDateLength.toISOString().slice(14, 19));
        } else {
            setAudioCurrTimeText(audioDateLength.toISOString().slice(11, 19));
        }
        scrubbingAudioRef.current = false;
        audioBarRef.current.currentTime = scrubbableProgressInput.current.value
    }

    const scrubbingDown = () => {
        scrubbingAudioRef.current = true;
    }

    const isStreamLive = () => {
        if(isAudioBarExpanded) {
            if(urlToPlay === "http://localhost:8080/api/v1/content/audio/live") {
                return (<><h3>Live Audio</h3>
                    <p>The current stream live</p></>)
            } else {
                return (<>
                    <h3>{playingShow.title}</h3>
                    <p>{playingShow.description}</p>
                    <div className="audio-progress-container">

                        <input id="audio-player-audio-progress" ref={scrubbableProgressInput}
                               type="range" onMouseUp={scrubAudio} max={audioLength}
                               minLength={0} defaultValue={(audioCurrTime > 0) ? audioCurrTime : 0} onMouseDown={scrubbingDown}></input>

                    <div className="audio-timestamps">
                    <span id="audio-curr-time">{audioCurrTimeText}</span>
                    <span id="audio-length">{audioLengthText}</span>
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
                        <span id="audio-curr-time">{audioCurrTimeText}</span>
                        <span id="audio-length">{audioLengthText}</span>
                    </div>

                </div></>)
            }
        }
    }

    const updateTime = (event) => {
        if(!(urlToPlay === "http://localhost:8080/api/v1/content/audio/live")) {
            setAudioCurrTime(Math.trunc(audioBarRef.current.currentTime))

            let audioDateLength = new Date(Math.trunc(audioBarRef.current.currentTime) * 1000)
            if(audioDateLength.getHours() !== 0) {
                setAudioCurrTimeText(audioDateLength.toISOString().slice(14, 19));
            } else {
                setAudioCurrTimeText(audioDateLength.toISOString().slice(11, 19));
            }
            if(!scrubbingAudioRef.current) {
                scrubbableProgressInput.current.value = audioCurrTime
            }
        }
    }

    const getEpisodeDetails = () => {
        if(isAudioBarExpanded) {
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
        setAudioLength(audioBlock.duration)

        let audioDateLength = new Date(audioBlock.duration * 1000)
        if(audioDateLength.getHours() !== 0) {
            setAudioLengthText(audioDateLength.toISOString().slice(14, 19));
        } else {
            setAudioLengthText(audioDateLength.toISOString().slice(11, 19));
        }
        setIsLoading(false);
    }

    const showHideAudioControls = () => {
        let audioControlBar = document.getElementById("audio-player-div");

        setIsAudioBarExpanded(!isAudioBarExpanded)
    }

    const audioPlayerComponent = () => {
        return (<audio crossOrigin="anonymous" onCanPlay={loadAudio} onPlay={playAudio} onPause={pauseAudio} ref={audioBarRef} id="audio-player" onTimeUpdate={updateTime} src={urlToPlay} controls={false}></audio>)
    }


    if (isAudioBarExpanded) {
        return (
            <div id="audio-player-div-expanded">
                {audioPlayerComponent()}
                <button disabled={isLoading} className="audio-player-play-button" onClick={togglePlay}>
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