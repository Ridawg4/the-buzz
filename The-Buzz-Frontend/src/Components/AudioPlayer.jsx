import {useContext, useState} from "react";
import {useContent} from "../Contexts/ContentContext.jsx";

function AudioPlayer() {
    // const [isPlaying, setIsPlaying] = useState(false);
    const { urlToPlay, fetchShowAudio } = useContent()

    const playAudio = () => {

    }

    const pauseAudio = () => {

    }

    const isPlaying = () => {

    }


    return (<><audio id="audio-player" src={urlToPlay} controls={true} ></audio>
    <button onClick={() => (
        fetchShowAudio()
    )}>Listen Live</button></>)
}

export default AudioPlayer;