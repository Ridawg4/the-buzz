import {createContext, useContext, useEffect, useRef, useState} from "react";
import {useUserAuth} from "./UserContext.jsx";
import {useMessage} from "./MessageContext.jsx";

const ContentContext = createContext(null);

export function ContentContextProvider({ children }) {
    const { setMessage } = useMessage();
    const [urlToPlay, setUrlToPlay] = useState("http://localhost:8080/api/v1/content/audio/live");


    // const { isModerator, userId } = useUserAuth();

    const fetchShowAudio = (showId) => {
        if(showId === null || showId === undefined) {
            setUrlToPlay("http://localhost:8080/api/v1/content/audio/live")
        }
    }

    const changeUrlToPlay = () => {
        setUrlToPlay("http://localhost:8080/api/v1/content/audio/91b3f8df-1d06-4428-96d9-bf5bc0174d50/recorded.m3u8");
    }



    // useEffect(() => {
    //
    //
    //     return () => {
    //
    //     };
    // }, [])

    return (<ContentContext.Provider value={{ urlToPlay, fetchShowAudio, changeUrlToPlay }} >
        {children}
    </ContentContext.Provider>);
}

export function useContent() {
    const context = useContext(ContentContext);
    if(context === null){
        throw new Error("UserAuth must be defined");
    }
    return context;
}