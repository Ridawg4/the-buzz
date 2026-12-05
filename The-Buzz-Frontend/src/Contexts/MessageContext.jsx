
import MessagePopup from "../Components/MessagePopup.jsx";
import {createContext, useContext, useState} from "react";


const MessageContext = createContext(null);

export function MessageContextProvider({ children }) {
    const [messageObject, setMessageObject] = useState({});
    const [isMessageVisible, setIsMessageVisible] = useState(false);

    const setMessage = (message, severity) => {
        if (severity === null || severity === undefined || severity === "error") {
            if(message === null || message === undefined) {
                setMessageObject({message: "An unknown error has occurred", severity: "error"})
            } else {
                if (typeof message === "string") {
                    setMessageObject({message: message, severity: "error"})
                } else {
                    setMessageObject({message: message.message, severity: "error"})
                }
            }
        }
        if(severity === "warning") {
            if(message === null || message === undefined) {
                setMessageObject({message: "Unknown warning", severity: "warning"})
            } else {
                setMessageObject({message: message, severity: "warning"})
            }
        }
        if(severity === "success") {
            if(message === null || message === undefined) {
                setMessageObject({message: "Unknown success", severity: "success"})
            } else {
                setMessageObject({message: message, severity: "success"})
            }
        }
        setIsMessageVisible(true)
    }

    return (<MessageContext.Provider value={{ setMessage }}>
        <MessagePopup severity={messageObject.severity} message={messageObject.message}
                      isVisible={isMessageVisible} setIsVisible={setIsMessageVisible}/>
        {children}
    </MessageContext.Provider>)
}

export function useMessage() {
    const context = useContext(MessageContext);
    if(context === null){
        throw new Error("messageContext must be defined");
    }
    return context;
}