import {createContext, useContext, useEffect, useRef, useState} from "react";
import {useUserAuth} from "./UserContext.jsx";

const DjActionsContent = createContext(null);

export function DjActionsContextProvider({ children }) {
    const { userId } = useUserAuth();
    const [djProfileExists, setDjProfileExists] = useState(false);
    const [loadingDjProfileStatus, setLoadingDjProfileStatus] = useState(true);

    const submitCreateDjProfileRequest = async (form) => {
        let formData = new FormData();


        await fetch("http://localhost:8080/api/v1/dj/create-dj-profile", {
            method: "POST",
            credentials: "include",
            body: form
        }).then((response) => {
            if (response.ok) {
                // loadUserDjDetails()
                setDjProfileExists(true);
            }
        })
        setLoadingDjProfileStatus(true)
    }

    const loadUserDjDetails = async () => {
        if(userId !== null) {
            await fetch("http://localhost:8080/api/v1/dj/get-user-dj?userId=" + userId, {
                credentials: 'include',
            }).then(result => {
                if(result.status === 404) {
                    setDjProfileExists(false)
                    setLoadingDjProfileStatus(false);
                } else if(result.status === 200) {
                    setDjProfileExists(true)
                    setLoadingDjProfileStatus(false);
                }
            })
        }
        console.log(userId);
    }

    useEffect(() => {
        let loadUserDjInterval = setInterval(() => {
            if(loadingDjProfileStatus) {
                loadUserDjDetails()
            }
        }, 1000)

        return () => {
            clearInterval(loadUserDjInterval);
        };
    }, [userId, setLoadingDjProfileStatus, loadingDjProfileStatus, loadUserDjDetails])

    return (<DjActionsContent.Provider value={{ djProfileExists, submitCreateDjProfileRequest, loadingDjProfileStatus }} >
        {children}
    </DjActionsContent.Provider>);
}

export function useDjActions() {
    const context = useContext(DjActionsContent);
    if(context === null){
        throw new Error("UserAuth must be defined");
    }
    return context;
}