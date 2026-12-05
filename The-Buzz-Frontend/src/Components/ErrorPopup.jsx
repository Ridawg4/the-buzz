import {useState} from "react";
import "../pages/css/ErrorPopup.css"

function ErrorPopup({errorMessage, severity, isVisible, setIsVisible}) {
    const closePopup = () => {
        setIsVisible(false)
    }

    const isPopupVisible = () => {
        if(isVisible) {
            return (
                <div className={"error-popup " + severity}>
                    <h3>An Error Has Occured</h3>
                    <p>{errorMessage}</p>
                    <button onClick={closePopup}>Close</button>
                </div>
            )
        } else {
            return null;
        }
    }

    return (isPopupVisible())
}

export default ErrorPopup;