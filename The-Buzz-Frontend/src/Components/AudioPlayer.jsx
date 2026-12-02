import {useState} from "react";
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

    const playAudio = () => {
        let audioBlock = document.getElementById("audio-player");

        setPlayButtonIcon(pauseIcon)
        audioBlock.play()
    }

    const pauseAudio = () => {
        let audioBlock = document.getElementById("audio-player");

        setPlayButtonIcon(playIcon)
        audioBlock.pause()
    }

    const togglePlay = () => {
        if(isPlaying){
            pauseAudio()
        } else {
            playAudio()
        }
        setIsPlaying(!isPlaying);
    }

    const getEpisodeDetails = () => {
        if(isExpanded) {
            return (<div className="episode-details">
                <h3>Live Audio</h3>
                <p>The current stream live</p>
            </div>)
        } else {
            return (<div className="episode-details-shrunk">
                <h3>Live Audio</h3>
                <p>The current stream live</p>
            </div>)
        }
    }

    const showHideAudioControls = () => {
        let audioControlBar = document.getElementById("audio-player-div");

        setIsExpanded(!isExpanded)
    }


    if(isExpanded) {
        return (
            <div id="audio-player-div-expanded">
                <button className="audio-player-play-button" onClick={togglePlay}>
                    <img src={playButtonIcon} alt="Play/Pause Audio" />
                </button>
                {getEpisodeDetails()}
                <button className="audio-player-hide-button" onClick={showHideAudioControls}>
                    <img src={downArrowIcon} alt="Show/Hide Audio Bar" />
                </button>
                <audio id="audio-player" src={urlToPlay} controls={false}></audio>

            </div>)
    } else {
        return (
            <div id="audio-player-div-shrunk">
                <button className="audio-player-play-button-shrunk" onClick={togglePlay}>
                    <img src={playButtonIcon} alt="Play/Pause Audio" />
                </button>
                {getEpisodeDetails()}
                <button className="audio-player-hide-button-shrunk" onClick={showHideAudioControls}>
                    <img src={upArrowIcon} alt="Show/Hide Audio Bar" />
                </button>
                <audio id="audio-player" src={urlToPlay} controls={false} ></audio>

            </div>)
    }
}

export default AudioPlayer;