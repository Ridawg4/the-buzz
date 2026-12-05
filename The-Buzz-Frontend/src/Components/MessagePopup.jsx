import {useState} from "react";
import "../pages/css/MessagePopup.css"

function MessagePopup({message, severity, isVisible, setIsVisible}) {
    const closePopup = () => {
        setIsVisible(false)
    }

    const isPopupVisible = () => {
        if(isVisible) {
            if(severity === "error") {
                    return (
                        <div className={"message-popup " + severity}>
                            <h3>An Error Has Occurred</h3>
                            <p>{message}</p>
                            <button onClick={closePopup}>Close</button>
                        </div>
                    )
            }
            if(severity === "warning") {
                return (
                    <div className={"message-popup " + severity}>
                        <h3>Notice</h3>
                        <p>{message}</p>
                        <button onClick={closePopup}>Close</button>
                    </div>
                )
            }

            if(severity === "success") {
                return (
                    <div className={"message-popup " + severity}>
                        <h3>Notice</h3>
                        <p>{message}</p>
                        <button onClick={closePopup}>Close</button>
                    </div>
                )
            }
        } else {
            return null;
        }
    }

    return (isPopupVisible())
}

export default MessagePopup;