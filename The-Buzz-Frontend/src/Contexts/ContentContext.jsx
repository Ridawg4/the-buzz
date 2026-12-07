import {createContext, useContext, useEffect, useRef, useState} from "react";
import {useUserAuth} from "./UserContext.jsx";
import {useMessage} from "./MessageContext.jsx";
import ReportContent from "../Components/ReportContent.jsx";

const ContentContext = createContext(null);

export function ContentContextProvider({ children }) {
    const { setMessage } = useMessage();
    const [contentToReport , setContentToReport] = useState(null);
    const [reportMenuVisible, setReportMenuVisible] = useState(false);
    const [playingShow, setPlayingShow] = useState(false);
    const [urlToPlay, setUrlToPlay] = useState("http://localhost:8080/api/v1/content/audio/live");


    // const { isModerator, userId } = useUserAuth();

    const fetchShowAudio = (show) => {
        if(show.showId === null || show.showId === undefined) {
            setUrlToPlay("http://localhost:8080/api/v1/content/audio/live")
        } if(show.showId === "live-audio") {
            setUrlToPlay("http://localhost:8080/api/v1/content/audio/live")
        }
        else {
            setPlayingShow(show)
            setUrlToPlay("http://localhost:8080/api/v1/content/audio/" + show.showId + "/recorded.m3u8")
        }
    }

    const initReportContentPopup = (content) => {
        setContentToReport(content)
        setReportMenuVisible(true)
    }

    const closeReportPopup = () => {
        setContentToReport(null)
        setReportMenuVisible(false)
    }

    const reportContent = async (form) => {

        return await fetch("http://localhost:8080/api/v1/content/report/report-content", {
            method: "POST",
            credentials: "include",
            body: form,
        }).then((res) => {
            if(res.status === 201) {
                setMessage("Report submitted!", "success")
                closeReportPopup()
            }
            if(res.status === 400) {
                setMessage()
            }
            if(res.status === 403) {
                setMessage("You are not authorized to report content", "error")
            }
            if(res.status === 500) {
                setMessage()
            }
        })
    }

    const getShowListings = async () => {
        return await fetch("http://localhost:8080/api/v1/content/shows", {
            method: "GET",
            credentials: "include",
        }).then((res) => {
            if(res.status === 200) {
                return res.json().then(data => {
                    return {success: true, data: data}
                })
            }
            if(res.status === 400) {
                setMessage()
            }
            if(res.status === 403) {
                setMessage("You are not authorized to view show listings", "error")
            }
            if(res.status === 500) {
                setMessage()
            }
        })
    }

    const getDjProfiles = async () => {
        return await fetch("http://localhost:8080/api/v1/content/dj", {
            method: "GET",
            credentials: "include",
        }).then((res) => {
            if(res.status === 200) {
                return res.json().then(data => {
                    return {success: true, data: data}
                })
            }
            if(res.status === 400) {
                setMessage()
            }
            if(res.status === 403) {
                setMessage("You are not authorized to view show listings", "error")
            }
            if(res.status === 500) {
                setMessage()
            }
        })
    }



    // useEffect(() => {
    //
    //
    //     return () => {
    //
    //     };
    // }, [])

    return (<ContentContext.Provider value={{ urlToPlay, fetchShowAudio, initReportContentPopup, reportContent, getShowListings, playingShow, getDjProfiles }} >
            <ReportContent contentToReport={contentToReport} isVisible={reportMenuVisible}
            closeReportPopup={closeReportPopup}/>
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